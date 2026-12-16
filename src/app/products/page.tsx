import { redirect } from "next/navigation";

/** Compatibility route for older catalogue URLs. The canonical catalogue is /parts. */
export default function ProductsAliasPage(): never {
  redirect("/parts");
}
