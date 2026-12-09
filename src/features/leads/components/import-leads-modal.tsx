"use client";

import { ArrowLeft, Download, FileUp, Upload } from "lucide-react";
import { useId, useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { Tabs } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { downloadFile } from "@/lib/utils";
import { useLeadStore } from "@/store/leads.store";
import { buildImportTemplateCsv, MAX_IMPORT_ROWS, previewLeadImport, type ImportPreview, type ImportPreviewRow, type ImportRowStatus } from "../services/lead-csv";

const MAX_FILE_BYTES = 2 * 1024 * 1024;
const PREVIEW_LIMIT = 200;

const STATUS: Record<ImportRowStatus, { label: string; tone: BadgeTone }> = {
  valid: { label: "Ready", tone: "success" },
  duplicate: { label: "Duplicate", tone: "warning" },
  invalid: { label: "Error", tone: "danger" },
};

const columns: DataTableColumn<ImportPreviewRow>[] = [
  { id: "line", header: "Line", cell: (row) => <span className="tabular-nums text-muted-foreground">{row.line}</span> },
  { id: "company", header: "Business", cell: (row) => <span className="font-medium">{row.company || "—"}</span> },
  { id: "status", header: "Result", cell: (row) => <Badge tone={STATUS[row.status].tone} size="sm">{STATUS[row.status].label}</Badge> },
  {
    id: "details",
    header: "Details",
    cell: (row) =>
      row.errors.length > 0 ? (
        <ul className="list-disc space-y-0.5 pl-4 text-xs text-danger">
          {row.errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      ) : row.duplicate ? (
        <span className="text-xs text-muted-foreground">
          {row.duplicate.inFile ? "Repeats" : "Matches saved lead"} “{row.duplicate.name}”: {row.duplicate.reason.toLowerCase()}
        </span>
      ) : (
        <span className="text-xs text-muted-foreground">Will be imported</span>
      ),
  },
];

export function ImportLeadsModal({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const addLeads = useLeadStore((state) => state.addLeads);
  const fileInputId = useId();
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [includeDuplicates, setIncludeDuplicates] = useState(false);
  const [filter, setFilter] = useState<"all" | ImportRowStatus>("all");
  const [importing, setImporting] = useState(false);

  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next) {
      setText("");
      setFileName(null);
      setPreview(null);
      setIncludeDuplicates(false);
      setFilter("all");
    }
  };

  const analyse = (content: string) => {
    const result = previewLeadImport(content, useLeadStore.getState().leads);
    if (result.fileError) {
      toast.error(result.fileError);
      return;
    }
    if (result.rows.length === 0) {
      toast.error("No data rows found below the header.");
      return;
    }
    setPreview(result);
  };

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      toast.error("The file is larger than 2 MB.");
      return;
    }
    const content = await file.text();
    setFileName(file.name);
    setText(content);
    analyse(content);
  };

  const counts = { valid: 0, duplicate: 0, invalid: 0 };
  preview?.rows.forEach((row) => (counts[row.status] += 1));
  const toImport = preview?.rows.filter((row) => row.input && (row.status === "valid" || (includeDuplicates && row.status === "duplicate"))) ?? [];
  const visibleRows = (preview?.rows ?? []).filter((row) => filter === "all" || row.status === filter);

  const runImport = async () => {
    const inputs = toImport.flatMap((row) => (row.input ? [row.input] : []));
    if (inputs.length === 0) return;
    setImporting(true);
    const result = await addLeads(inputs, { type: "lead_created", title: "Lead imported from CSV", description: fileName ?? undefined });
    setImporting(false);
    if (!result.ok) {
      toast.error(result.error.message);
      return;
    }
    const skipped = (preview?.rows.length ?? 0) - inputs.length;
    toast.success(`Imported ${result.data.created.length} lead${result.data.created.length === 1 ? "" : "s"}`, {
      description: [skipped > 0 && `${skipped} skipped`, result.data.failed > 0 && `${result.data.failed} failed to save`].filter(Boolean).join(", ") || undefined,
    });
    close(false);
  };

  return (
    <Modal
      open={open}
      onOpenChange={close}
      size="xl"
      title="Import leads from CSV"
      description={preview ? "Check the preview. Only rows marked Ready are imported unless you include duplicates." : `Up to ${MAX_IMPORT_ROWS} rows. The first row must contain column headers.`}
      footer={
        preview ? (
          <>
            <Button variant="outline" onClick={() => setPreview(null)}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back
            </Button>
            <Button onClick={() => void runImport()} disabled={toImport.length === 0} loading={importing}>
              {!importing && <Upload className="size-4" aria-hidden="true" />}
              Import {toImport.length} lead{toImport.length === 1 ? "" : "s"}
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" onClick={() => close(false)}>
              Cancel
            </Button>
            <Button onClick={() => analyse(text)} disabled={!text.trim()}>
              Preview import
            </Button>
          </>
        )
      }
    >
      {!preview ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-muted/30 px-6 py-8 text-center">
            <FileUp className="size-8 text-primary" aria-hidden="true" />
            <div>
              <label htmlFor={fileInputId} className="cursor-pointer font-medium text-primary hover:underline">
                Choose a CSV file
              </label>
              <p className="text-sm text-muted-foreground">or paste CSV text below</p>
            </div>
            <input id={fileInputId} type="file" accept=".csv,text/csv" className="sr-only" onChange={(event) => void onFile(event)} />
            {fileName && <p className="text-xs text-muted-foreground">Loaded {fileName}</p>}
            <Button variant="ghost" size="sm" onClick={() => downloadFile("leads-import-template.csv", buildImportTemplateCsv(), "text/csv")}>
              <Download className="size-4" aria-hidden="true" />
              Download template
            </Button>
          </div>
          <FormField id="csv-text" label="CSV text" hint="Columns are matched by name, e.g. Business name, Email, Phone, Status, Tags.">
            <Textarea
              id="csv-text"
              rows={6}
              value={text}
              onChange={(event) => setText(event.target.value)}
              aria-describedby="csv-text-description"
              className="font-mono text-xs"
              placeholder={"Business name,Public business email,City,Country\nExample Bakery,hello@examplebakery.example,Austin,United States"}
            />
          </FormField>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-3 text-center">
            {(["valid", "duplicate", "invalid"] as const).map((status) => (
              <div key={status} className="rounded-lg border border-border p-3">
                <p className="text-2xl font-semibold tabular-nums">{counts[status]}</p>
                <p className="text-xs text-muted-foreground">{{ valid: "Ready to import", duplicate: "Possible duplicates", invalid: "With errors" }[status]}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Matched columns: {preview.mappedHeaders.map((item) => (item.header === item.field ? item.header : `${item.header} → ${item.field}`)).join(", ")}.
            {preview.ignoredHeaders.length > 0 && ` Ignored: ${preview.ignoredHeaders.join(", ")}.`} Rows without a contact eligibility are imported as “Needs review”.
          </p>
          {counts.duplicate > 0 && (
            <Checkbox
              checked={includeDuplicates}
              onChange={(event) => setIncludeDuplicates(event.target.checked)}
              label={`Also import ${counts.duplicate} possible duplicate${counts.duplicate === 1 ? "" : "s"}`}
              description="Only if you are sure they are different businesses."
            />
          )}
          {counts.invalid > 0 && <Alert tone="warning">Rows with errors are skipped. Fix them in the file and import again.</Alert>}
          <Tabs
            label="Filter preview rows"
            variant="pills"
            value={filter}
            onValueChange={(value) => setFilter(value === "valid" || value === "duplicate" || value === "invalid" ? value : "all")}
            items={[
              { id: "all", label: "All", count: preview.rows.length },
              { id: "valid", label: "Ready", count: counts.valid },
              { id: "duplicate", label: "Duplicates", count: counts.duplicate },
              { id: "invalid", label: "Errors", count: counts.invalid },
            ]}
          />
          <DataTable caption="Import preview" columns={columns} data={visibleRows.slice(0, PREVIEW_LIMIT)} getRowId={(row) => String(row.line)} />
          {visibleRows.length > PREVIEW_LIMIT && <p className="text-xs text-muted-foreground">Showing the first {PREVIEW_LIMIT} of {visibleRows.length} rows. All rows are imported.</p>}
        </div>
      )}
    </Modal>
  );
}
