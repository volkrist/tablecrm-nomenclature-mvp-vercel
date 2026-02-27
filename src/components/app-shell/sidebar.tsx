import Link from "next/link"
import { Separator } from "@/components/ui/separator"

export function Sidebar() {
  return (
    <aside className="h-screen w-64 border-r bg-background">
      <div className="px-4 py-4">
        <div className="text-sm font-semibold">TableCRM MVP</div>
        <div className="text-xs text-muted-foreground">Nomenclature</div>
      </div>
      <Separator />
      <nav className="px-2 py-3 text-sm">
        <Link
          href="/nomenclature/new"
          className="block rounded-md px-3 py-2 hover:bg-muted"
        >
          Create product
        </Link>
      </nav>
    </aside>
  )
}
