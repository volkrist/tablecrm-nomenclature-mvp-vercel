import { AppShell } from "@/components/app-shell/app-shell"
import { Topbar } from "@/components/app-shell/topbar"
import { ProductForm } from "@/components/nomenclature/product-form"

export default function Page() {
  return (
    <AppShell>
      <Topbar title="Create product" />
      <div className="p-4 max-w-4xl">
        <ProductForm />
      </div>
    </AppShell>
  )
}
