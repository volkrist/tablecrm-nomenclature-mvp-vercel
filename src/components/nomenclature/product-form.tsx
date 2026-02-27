"use client"

import { useMemo, useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { toast } from "sonner"

type FormState = {
  name: string
  type: string
  description_short: string
  description_long: string
  code: string
  unit: string
  category: string
  global_category_id: string
  cashback_type: string
  marketplace_price: string
  chatting_percent: string
  seo_title: string
  seo_description: string
  seo_keywords: string
  address: string
  latitude: string
  longitude: string
}

const DRAFT_KEY = "nomenclature-product-draft"

const DEFAULTS: FormState = {
  name: "",
  type: "product",
  description_short: "",
  description_long: "",
  code: "",
  unit: "",
  category: "",
  global_category_id: "",
  cashback_type: "lcard_cashback",
  marketplace_price: "",
  chatting_percent: "",
  seo_title: "",
  seo_description: "",
  seo_keywords: "",
  address: "",
  latitude: "",
  longitude: "",
}

function toNumberOrNull(v: string) {
  const t = v.trim()
  if (!t) return null
  const n = Number(t)
  return Number.isFinite(n) ? n : null
}

export function ProductForm() {
  const [form, setForm] = useState<FormState>(() => {
    if (typeof window === "undefined") return DEFAULTS
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      if (!raw) return DEFAULTS
      const parsed = JSON.parse(raw) as Partial<FormState>
      return { ...DEFAULTS, ...parsed }
    } catch {
      return DEFAULTS
    }
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [response, setResponse] = useState<any>(null)
  const saveDraftTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Сохраняем черновик при изменении формы (debounce 400ms)
  useEffect(() => {
    saveDraftTimeoutRef.current = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(form))
      } catch (_) {}
      saveDraftTimeoutRef.current = null
    }, 400)
    return () => {
      if (saveDraftTimeoutRef.current) clearTimeout(saveDraftTimeoutRef.current)
    }
  }, [form])

  const seoKeywordsArr = useMemo(() => {
    const raw = form.seo_keywords.trim()
    if (!raw) return []
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
  }, [form.seo_keywords])

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function fillSeoFromName() {
    const name = form.name.trim()
    if (!name) {
      toast.error("Сначала введите name")
      return
    }
    setForm((prev) => ({
      ...prev,
      seo_title: name,
      seo_description: prev.description_short.trim() || `Краткое описание: ${name}`,
      seo_keywords: name.split(" ").slice(0, 5).join(", "),
    }))
    toast.success("SEO заполнено из name")
  }

  async function onSubmit() {
    setError(null)
    setResponse(null)

    // минимальная локальная проверка (остальное пусть валидирует API)
    if (!form.name.trim()) return setError("name is required")
    if (!form.type.trim()) return setError("type is required")
    if (!toNumberOrNull(form.unit)) return setError("unit (id) is required and must be a number")
    if (!toNumberOrNull(form.category)) return setError("category (id) is required and must be a number")

    const payload: any = {
      name: form.name.trim(),
      type: form.type.trim(),
      description_short: form.description_short.trim(),
      description_long: form.description_long.trim(),
      code: form.code.trim(),
      unit: toNumberOrNull(form.unit),
      category: toNumberOrNull(form.category),
      cashback_type: form.cashback_type.trim() || null,
      seo_title: form.seo_title.trim(),
      seo_description: form.seo_description.trim(),
      seo_keywords: seoKeywordsArr,
      global_category_id: toNumberOrNull(form.global_category_id),
      marketplace_price: toNumberOrNull(form.marketplace_price),
      chatting_percent: toNumberOrNull(form.chatting_percent),
      address: form.address.trim(),
      latitude: toNumberOrNull(form.latitude),
      longitude: toNumberOrNull(form.longitude),
    }

    // убираем null/"" чтобы не мешать API (MVP)
    Object.keys(payload).forEach((k) => {
      const v = payload[k]
      if (v === null) delete payload[k]
      if (typeof v === "string" && v === "") delete payload[k]
      if (Array.isArray(v) && v.length === 0) delete payload[k]
    })

    try {
      setSubmitting(true)
      const res = await fetch("/api/nomenclature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const text = await res.text()
      let data: any = null
      try {
        data = text ? JSON.parse(text) : null
      } catch {
        data = { raw: text }
      }

      if (!res.ok) {
        const msg =
          (data && (data.message || data.error || JSON.stringify(data))) ||
          `HTTP ${res.status}`
        setError(msg)
        toast.error("Create failed")
        return
      }

      setResponse(data)
      toast.success("Created")
    } catch (e: any) {
      setError(e?.message || "Request failed")
      toast.error("Request failed")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-4">
      {error && (
        <Alert>
          <AlertDescription className="break-words">{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Basic</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <Input placeholder="name (required)" value={form.name} onChange={(e) => set("name", e.target.value)} />
          <Input placeholder="type (required, e.g. product)" value={form.type} onChange={(e) => set("type", e.target.value)} />
          <Input placeholder="code" value={form.code} onChange={(e) => set("code", e.target.value)} />
          <Textarea placeholder="description_short" value={form.description_short} onChange={(e) => set("description_short", e.target.value)} />
          <Textarea placeholder="description_long" value={form.description_long} onChange={(e) => set("description_long", e.target.value)} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Category & Price</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <Input placeholder="unit (required, id number)" value={form.unit} onChange={(e) => set("unit", e.target.value)} />
          <Input placeholder="category (required, id number)" value={form.category} onChange={(e) => set("category", e.target.value)} />
          <Input placeholder="global_category_id (id number)" value={form.global_category_id} onChange={(e) => set("global_category_id", e.target.value)} />
          <Input placeholder="marketplace_price (number)" value={form.marketplace_price} onChange={(e) => set("marketplace_price", e.target.value)} />
          <Input placeholder="cashback_type" value={form.cashback_type} onChange={(e) => set("cashback_type", e.target.value)} />
          <Input placeholder="chatting_percent (number)" value={form.chatting_percent} onChange={(e) => set("chatting_percent", e.target.value)} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>SEO</CardTitle>
          <Button type="button" variant="outline" size="sm" onClick={fillSeoFromName}>
            Generate from name
          </Button>
        </CardHeader>
        <CardContent className="grid gap-3">
          <Input placeholder="seo_title" value={form.seo_title} onChange={(e) => set("seo_title", e.target.value)} />
          <Textarea placeholder="seo_description" value={form.seo_description} onChange={(e) => set("seo_description", e.target.value)} />
          <Input
            placeholder="seo_keywords (comma separated)"
            value={form.seo_keywords}
            onChange={(e) => set("seo_keywords", e.target.value)}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Address</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <Input placeholder="address" value={form.address} onChange={(e) => set("address", e.target.value)} />
          <Input placeholder="latitude" value={form.latitude} onChange={(e) => set("latitude", e.target.value)} />
          <Input placeholder="longitude" value={form.longitude} onChange={(e) => set("longitude", e.target.value)} />
        </CardContent>
      </Card>

      <div className="flex gap-2">
        <Button disabled={submitting} onClick={onSubmit}>
          {submitting ? "Creating..." : "Create"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={submitting}
          onClick={() => {
            setForm(DEFAULTS)
            setError(null)
            setResponse(null)
            toast.message("Reset")
          }}
        >
          Reset
        </Button>
      </div>

      {response && (
        <Card>
          <CardHeader>
            <CardTitle>Response</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-xs overflow-auto whitespace-pre-wrap">
              {JSON.stringify(response, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
