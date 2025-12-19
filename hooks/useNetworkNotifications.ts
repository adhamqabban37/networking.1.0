import { useEffect, useRef } from "react";
import { NetworkDevice } from "../types";

interface DeviceStatusChange {
  device: NetworkDevice;
  previousStatus: string;
  newStatus: string;
}

export const useNetworkNotifications = (devices: NetworkDevice[]) => {
  const previousDevicesRef = useRef<Map<string, string>>(new Map());
  const notificationPermissionRef = useRef<NotificationPermission>("default");

  // Request notification permission on mount
  useEffect(() => {
    if ("Notification" in window) {
      if (Notification.permission === "default") {
        Notification.requestPermission().then((permission) => {
          notificationPermissionRef.current = permission;
          if (permission === "granted") {
            console.log("Notification permission granted");
          }
        });
      } else {
        notificationPermissionRef.current = Notification.permission;
      }
    }
  }, []);

  // Monitor device status changes
  useEffect(() => {
    if (notificationPermissionRef.current !== "granted") return;
    if (devices.length === 0) return;

    const changes: DeviceStatusChange[] = [];

    devices.forEach((device) => {
      const previousStatus = previousDevicesRef.current.get(device.ip);

      if (previousStatus && previousStatus !== device.status) {
        changes.push({
          device,
          previousStatus,
          newStatus: device.status,
        });
      }

      // Update the previous status
      previousDevicesRef.current.set(device.ip, device.status);
    });

    // Send notifications for changes
    changes.forEach((change) => {
      const { device, previousStatus, newStatus } = change;

      let title = "";
      let body = "";
      let icon = "🔔";

      if (newStatus === "offline" && previousStatus === "online") {
        title = "Device Went Offline";
        body = `${device.nickname || device.hostname} (${
          device.ip
        }) is no longer responding`;
        icon = "🔴";
      } else if (newStatus === "online" && previousStatus === "offline") {
        title = "Device Came Online";
        body = `${device.nickname || device.hostname} (${
          device.ip
        }) is back online`;
        icon = "🟢";
      } else if (newStatus === "warning") {
        title = "Device Has High Latency";
        body = `${device.nickname || device.hostname} (${device.ip}) latency: ${
          device.latency
        }ms`;
        icon = "⚠️";
      }

      if (title && body) {
        new Notification(title, {
          body,
          icon: "/favicon.ico",
          badge: "/favicon.ico",
          tag: device.ip, // Prevent duplicate notifications
          renotify: false,
        });

        console.log(`📢 ${icon} ${title}: ${body}`);
      }
    });
  }, [devices]);

  return {
    permission: notificationPermissionRef.current,
    requestPermission: () => {
      if ("Notification" in window) {
        return Notification.requestPermission().then((permission) => {
          notificationPermissionRef.current = permission;
          return permission;
        });
      }
      return Promise.resolve("denied" as NotificationPermission);
    },
  };
};
