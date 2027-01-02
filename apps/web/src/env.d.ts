interface ImportMetaEnv {
  readonly PUBLIC_CAPTURA_URL?: string;
  readonly PUBLIC_WHATSAPP?: string;
  readonly PUBLIC_SECCIONES?: string;
  readonly PUBLIC_PRECIO_CONOZCAN?: string;
  readonly PUBLIC_PRECIO_CATALOGO?: string;
  readonly PUBLIC_PRECIO_RESERVAS?: string;
  readonly PUBLIC_PRECIO_TIENDA?: string;
  readonly PUBLIC_PRECIO_PANEL?: string;
  readonly PUBLIC_PRECIO_ESENCIAL_MES?: string;
  readonly PUBLIC_PRECIO_PRIORITARIO_MES?: string;
  readonly PUBLIC_SITIO?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
