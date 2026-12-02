import { notFound } from "next/navigation";
import { EntryForm, type ProductOption } from "@/components/admin/EntryForm";
import { Alert } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth";
import { getEntry, listEntries } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function EditEntryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ baru?: string }>;
}) {
  await requireAdminPage();
  const { id } = await params;
  const n = Number(id);
  if (!Number.isInteger(n) || n < 1) notFound();
  const entry = await getEntry(n);
  if (!entry) notFound();
  const sp = await searchParams;

  const products: ProductOption[] = (await listEntries({ type: "produk" })).map((p) => ({
    id: p.id,
    title: p.title,
    cycle: p.cycle,
    selected: p.data.terpilih === "ya",
  }));

  return (
    <div className="space-y-5">
      {sp.baru === "1" && <Alert kind="success">Konten baru berhasil dibuat dan disimpan ke database.</Alert>}
      <EntryForm
        key={entry.id}
        typeKey={entry.type}
        products={products}
        initial={{
          id: entry.id,
          title: entry.title,
          summary: entry.summary,
          page: entry.page,
          submenu: entry.submenu,
          cycle: entry.cycle,
          productId: entry.productId,
          status: entry.status,
          access: entry.access,
          data: entry.data,
        }}
      />
    </div>
  );
}
