export function Topbar({ title }: { title: string }) {
  return (
    <header className="h-14 border-b bg-background px-4 flex items-center">
      <h1 className="text-sm font-semibold">{title}</h1>
    </header>
  )
}
