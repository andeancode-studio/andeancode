// Enlaces del Worker del panel, declarados en cloudflare.config.ts.
declare module "cloudflare:workers" {
  export const env: {
    BASE: import("@andeancode/db").EnlaceD1;
  };
}
