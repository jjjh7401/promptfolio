// next-intl 네비게이션 래퍼 - 로케일 인식 Link, redirect, useRouter 등 제공
import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
