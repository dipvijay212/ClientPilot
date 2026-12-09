"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { saveSearchSchema, type SaveSearchValues } from "../schemas/lead-finder.schema";

export interface SaveSearchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  summary: string;
  onSave: (name: string) => Promise<boolean>;
}

export function SaveSearchModal({ open, onOpenChange, summary, onSave }: SaveSearchModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SaveSearchValues>({ resolver: zodResolver(saveSearchSchema), defaultValues: { name: "" } });

  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next) reset({ name: "" });
  };

  return (
    <Modal
      open={open}
      onOpenChange={close}
      size="sm"
      title="Save search filters"
      description={summary}
      footer={
        <>
          <Button variant="outline" onClick={() => close(false)}>
            Cancel
          </Button>
          <Button type="submit" form="save-search-form" loading={isSubmitting}>
            Save
          </Button>
        </>
      }
    >
      <form
        id="save-search-form"
        noValidate
        onSubmit={handleSubmit(async ({ name }) => {
          if (await onSave(name)) close(false);
        })}
      >
        <FormField id="ss-name" label="Name" required error={errors.name?.message}>
          <Input
            id="ss-name"
            placeholder="e.g. Surat saree shops without websites"
            invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "ss-name-description" : undefined}
            data-autofocus
            {...register("name")}
          />
        </FormField>
      </form>
    </Modal>
  );
}
