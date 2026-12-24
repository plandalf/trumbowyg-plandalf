export function policy(host) {
  const origin = "https://" + host;
  return (
    "default-src 'self'; script-src-elem 'self' " +
    origin +
    " https://js.stripe.com https://*.js.stripe.com https://*.paypal.com https://*.paypalobjects.com; frame-src " +
    origin +
    " https://js.stripe.com https://*.js.stripe.com https://hooks.stripe.com https://*.paypal.com; connect-src 'self' " +
    origin +
    " https://countdown.plandalf.dev https://api.stripe.com https://*.paypal.com https://fonts.googleapis.com https://fonts.gstatic.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: " +
    origin +
    " https://plandalf.dev https://*.r2.cloudflarestorage.com https://*.paypalobjects.com"
  );
}
