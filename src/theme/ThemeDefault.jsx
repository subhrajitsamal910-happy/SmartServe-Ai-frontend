import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { setPageDefault } from "./theme";

const DESIGNED_DARK = ["/login", "/register", "/forgot-password", "/reset-password", "/password-reset-success"];

export default function ThemeDefault() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    setPageDefault(DESIGNED_DARK.includes(pathname.replace(/(.)\/+$/, "$1")) ? "dark" : "light");
  }, [pathname]);
  return null;
}
