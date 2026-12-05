SET LOCAL lock_timeout = '3s';

CREATE TABLE public.gyx_admin_settings_nonces (
  nonce text PRIMARY KEY,
  expires_at timestamptz NOT NULL
);
CREATE INDEX gyx_admin_settings_nonces_expiry_idx ON public.gyx_admin_settings_nonces(expires_at);
ALTER TABLE public.gyx_admin_settings_nonces ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.gyx_admin_settings_nonces FROM PUBLIC, anon, authenticated, service_role;

CREATE FUNCTION public.gyx_admin_public_settings_gateway(p_ts bigint, p_nonce text, p_body text, p_sign text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE
 secret_value text;
 expected bytea;
 provided bytea;
 difference integer:=0;
 i integer;
 written integer;
 request_data jsonb;
 result_data jsonb;
 selected_key text;
 value_text text;
 expected_update timestamptz;
 ref_now timestamptz:=statement_timestamp();
 epoch_seconds bigint:=floor(extract(epoch FROM ref_now))::bigint;
 allowed text[] := ARRAY['site_name','support_email','support_telegram','background_music_url'];
BEGIN
 IF p_ts IS NULL OR p_ts NOT BETWEEN epoch_seconds-120 AND epoch_seconds+120
 OR p_nonce IS NULL OR p_nonce !~ '^[a-f0-9]{36}$'
 OR p_body IS NULL OR octet_length(p_body)>8192
 OR p_sign IS NULL OR p_sign !~ '^[a-f0-9]{64}$'
 THEN RETURN NULL; END IF;

 SELECT decrypted_secret INTO secret_value FROM vault.decrypted_secrets
 WHERE name='gyx_admin_public_settings_hmac_v1' LIMIT 1;
 IF secret_value IS NULL OR secret_value !~ '^[A-Za-z0-9_-]{43,128}$' THEN RETURN NULL; END IF;

 expected:=extensions.hmac(convert_to('gyx-admin-public-settings-v1'||chr(10)||p_ts::text||chr(10)||p_nonce||chr(10)||p_body,'UTF8'),
   convert_to(secret_value,'UTF8'),'sha256');
 provided:=decode(p_sign,'hex');
 FOR i IN 0..31 LOOP difference:=difference | (get_byte(expected,i) # get_byte(provided,i)); END LOOP;
 IF difference<>0 THEN RETURN NULL; END IF;

 INSERT INTO public.gyx_admin_settings_nonces(nonce,expires_at)
 VALUES (p_nonce,ref_now+interval '5 minutes') ON CONFLICT DO NOTHING;
 GET DIAGNOSTICS written=ROW_COUNT;
 IF written<>1 THEN RETURN NULL; END IF;
 DELETE FROM public.gyx_admin_settings_nonces WHERE nonce IN (
   SELECT nonce FROM public.gyx_admin_settings_nonces WHERE expires_at<ref_now
   ORDER BY expires_at LIMIT 100
 );

 BEGIN
  request_data:=p_body::jsonb;
 EXCEPTION WHEN invalid_text_representation THEN
  RETURN jsonb_build_object('ok',false,'error','invalid_request');
 END;
 IF coalesce(request_data->>'actor','') !~ '^control:[a-f0-9-]{36}$'
 THEN RETURN jsonb_build_object('ok',false,'error','invalid_request'); END IF;

 IF request_data->>'action'='list' THEN
  SELECT coalesce(jsonb_agg(jsonb_build_object('key',key,'label',label,'value',value,'updated_at',updated_at) ORDER BY key),'[]')
  INTO result_data FROM public.site_settings WHERE is_public IS TRUE AND key=ANY(allowed);
  RETURN jsonb_build_object('ok',true,'rows',result_data);
 END IF;

 IF request_data->>'action' IS DISTINCT FROM 'save'
 OR NOT coalesce((request_data->>'key')=ANY(allowed),false)
 OR jsonb_typeof(request_data->'value') IS DISTINCT FROM 'string'
 THEN RETURN jsonb_build_object('ok',false,'error','invalid_request'); END IF;

 selected_key:=request_data->>'key';
 value_text:=btrim(request_data->>'value');
 IF length(value_text)>500 OR value_text ~ '[[:cntrl:]<>]'
 OR (selected_key='site_name' AND (length(value_text)<1 OR length(value_text)>100))
 OR (selected_key='support_email' AND value_text<>'' AND value_text !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$')
 OR (selected_key='support_telegram' AND value_text<>'' AND value_text !~ '^(@?[A-Za-z0-9_]{5,32}|https://t\.me/[A-Za-z0-9_]{5,32})$')
 OR (selected_key='background_music_url' AND value_text<>'' AND value_text !~ '^https://[^[:space:]]+$')
 THEN RETURN jsonb_build_object('ok',false,'error','invalid_value'); END IF;

 BEGIN
  expected_update:=(request_data->>'updated_at')::timestamptz;
 EXCEPTION WHEN invalid_datetime_format OR datetime_field_overflow THEN
  RETURN jsonb_build_object('ok',false,'error','invalid_request');
 END;
 UPDATE public.site_settings SET value=value_text,updated_at=ref_now,updated_by=NULL
 WHERE key=selected_key AND is_public IS TRUE AND updated_at IS NOT DISTINCT FROM expected_update
 RETURNING jsonb_build_object('key',key,'label',label,'value',value,'updated_at',updated_at) INTO result_data;
 IF NOT FOUND THEN RETURN jsonb_build_object('ok',false,'error','setting_changed'); END IF;
 RETURN jsonb_build_object('ok',true,'row',result_data);
END
$$;
REVOKE ALL ON FUNCTION public.gyx_admin_public_settings_gateway(bigint,text,text,text) FROM PUBLIC, authenticated;
GRANT EXECUTE ON FUNCTION public.gyx_admin_public_settings_gateway(bigint,text,text,text) TO anon, service_role;
