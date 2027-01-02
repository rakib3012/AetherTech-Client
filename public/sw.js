self.addEventListener("push", (event) => {
  const defaults = {
    title: "New Order",
    body: "A new order was placed on AetherTech.",
    url: "/admin/orders",
    tag: "aethertech-order",
  };

  let payload = defaults;

  if (event.data) {
    try {
      const parsed = event.data.json();
      if (parsed && typeof parsed === "object") {
        payload = {
          title:
            typeof parsed.title === "string" && parsed.title.trim()
              ? parsed.title.trim()
              : defaults.title,
          body:
            typeof parsed.body === "string" && parsed.body.trim()
              ? parsed.body.trim()
              : defaults.body,
          url:
            typeof parsed.url === "string" &&
            parsed.url.startsWith("/") &&
            !parsed.url.startsWith("//")
              ? parsed.url
              : defaults.url,
          tag:
            typeof parsed.tag === "string" && parsed.tag.trim()
              ? parsed.tag.trim()
              : defaults.tag,
        };
      }
    } catch {
      payload = defaults;
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      tag: payload.tag,
      renotify: true,
      data: { url: payload.url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const rawUrl =
    event.notification.data && typeof event.notification.data.url === "string"
      ? event.notification.data.url
      : "/admin/orders";
  const targetPath =
    rawUrl.startsWith("/") && !rawUrl.startsWith("//")
      ? rawUrl
      : "/admin/orders";
  const targetUrl = new URL(targetPath, self.location.origin).href;

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then(async (clientList) => {
        for (const client of clientList) {
          const clientUrl = new URL(client.url);
          if (
            clientUrl.origin === self.location.origin &&
            clientUrl.pathname.startsWith("/admin")
          ) {
            if ("focus" in client) {
              await client.focus();
            }
            if ("navigate" in client && client.url !== targetUrl) {
              await client.navigate(targetUrl);
            }
            return;
          }
        }

        if (self.clients.openWindow) {
          await self.clients.openWindow(targetUrl);
        }
      }),
  );
});
