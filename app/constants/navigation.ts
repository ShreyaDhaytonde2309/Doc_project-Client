import { FileText, UploadCloud } from "lucide-react";

import { ROUTES } from "./routes";

export const NAV_LINKS = {
  admin: [
    { href: ROUTES.ADMIN_UPLOADS, label: "Uploads", icon: UploadCloud },
    { href: ROUTES.ADMIN_LIBRARY, label: "Document Library", icon: FileText },
  ],
};
