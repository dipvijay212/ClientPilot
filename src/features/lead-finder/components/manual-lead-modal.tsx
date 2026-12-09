"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useLeadStore } from "@/store/leads.store";
import { BUSINESS_CATEGORIES, CATEGORY_LABELS, findCountry, findState, LOCATIONS, SERVICE_LABELS, TARGET_SERVICES } from "../constants";
import { manualLeadSchema, type ManualLeadValues } from "../schemas/lead-finder.schema";
import { findLeadDuplicate } from "../services/duplicates";
import { manualToLeadInput } from "../services/lead-finder.service";
import type { DuplicateMatch } from "../types";

const DEFAULT_VALUES: ManualLeadValues = {
  businessName: "",
  contactName: "",
  category: "retail",
  country: "India",
  state: "",
  city: "",
  website: "",
  email: "",
  phone: "",
  recommendedService: "website_development",
  notes: "",
};

export function ManualLeadModal({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const addLeads = useLeadStore((state) => state.addLeads);
  const [duplicate, setDuplicate] = useState<DuplicateMatch | null>(null);
  const form = useForm<ManualLeadValues>({ resolver: zodResolver(manualLeadSchema), defaultValues: DEFAULT_VALUES });
  const {
    register,
    control,
    setValue,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = form;
  const country = useWatch({ control, name: "country" });
  const state = useWatch({ control, name: "state" });
  const states = findCountry(country)?.states ?? [];
  const cities = findState(country, state)?.cities ?? [];

  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next) {
      reset(DEFAULT_VALUES);
      setDuplicate(null);
    }
  };

  const save = async (values: ManualLeadValues, allowDuplicate: boolean) => {
    const match = findLeadDuplicate(
      { name: values.businessName, city: values.city, website: values.website, email: values.email, phone: values.phone },
      useLeadStore.getState().leads,
    );
    if (match && !allowDuplicate) {
      setDuplicate(match);
      return;
    }
    const result = await addLeads([manualToLeadInput(values, new Date().toISOString())]);
    if (!result.ok) {
      toast.error(result.error.message);
      return;
    }
    toast.success(`Added ${values.businessName} to leads`);
    close(false);
  };

  const field = (id: keyof ManualLeadValues) => ({
    id: `ml-${id}`,
    invalid: Boolean(errors[id]),
    "aria-describedby": errors[id] ? `ml-${id}-description` : undefined,
  });

  return (
    <Modal
      open={open}
      onOpenChange={close}
      size="lg"
      title="Add lead manually"
      description="For a business you found yourself. Websites you enter are saved as unverified."
      footer={
        <>
          <Button variant="outline" onClick={() => close(false)}>
            Cancel
          </Button>
          {duplicate ? (
            <Button loading={isSubmitting} onClick={handleSubmit((values) => save(values, true))}>
              Save anyway
            </Button>
          ) : (
            <Button type="submit" form="manual-lead-form" loading={isSubmitting}>
              Save lead
            </Button>
          )}
        </>
      }
    >
      <form id="manual-lead-form" noValidate onSubmit={handleSubmit((values) => save(values, false))} className="grid gap-4 sm:grid-cols-2">
        {duplicate && (
          <Alert tone="warning" title="This may already be a lead" className="sm:col-span-2">
            Matches “{duplicate.name}”: {duplicate.reason.toLowerCase()}. Save anyway only if it is a different business.
          </Alert>
        )}
        <FormField id="ml-businessName" label="Business name" required error={errors.businessName?.message}>
          <Input {...field("businessName")} autoComplete="organization" data-autofocus {...register("businessName", { onChange: () => setDuplicate(null) })} />
        </FormField>
        <FormField id="ml-contactName" label="Contact person" error={errors.contactName?.message} hint="Optional">
          <Input {...field("contactName")} autoComplete="name" {...register("contactName")} />
        </FormField>
        <FormField id="ml-category" label="Business category" required>
          <Select {...field("category")} options={BUSINESS_CATEGORIES.map((value) => ({ value, label: CATEGORY_LABELS[value] }))} {...register("category")} />
        </FormField>
        <FormField id="ml-recommendedService" label="Recommended service" required>
          <Select {...field("recommendedService")} options={TARGET_SERVICES.map((value) => ({ value, label: SERVICE_LABELS[value] }))} {...register("recommendedService")} />
        </FormField>
        <FormField id="ml-country" label="Country" required error={errors.country?.message}>
          <Select
            {...field("country")}
            options={LOCATIONS.map((item) => ({ value: item.name, label: item.name }))}
            {...register("country", {
              onChange: () => {
                setValue("state", "");
                setValue("city", "");
              },
            })}
          />
        </FormField>
        <FormField id="ml-state" label="State / region" error={errors.state?.message}>
          <Select {...field("state")} placeholder="Not specified" options={states.map((item) => ({ value: item.name, label: item.name }))} {...register("state", { onChange: () => setValue("city", "") })} />
        </FormField>
        <FormField id="ml-city" label="City" error={errors.city?.message}>
          <Select {...field("city")} placeholder="Not specified" disabled={!state} options={cities.map((city) => ({ value: city, label: city }))} {...register("city")} />
        </FormField>
        <FormField id="ml-website" label="Website" error={errors.website?.message} hint="Optional. Include https://">
          <Input {...field("website")} type="url" inputMode="url" placeholder="https://" aria-describedby="ml-website-description" {...register("website", { onChange: () => setDuplicate(null) })} />
        </FormField>
        <FormField id="ml-email" label="Public business email" error={errors.email?.message}>
          <Input {...field("email")} type="email" autoComplete="off" {...register("email", { onChange: () => setDuplicate(null) })} />
        </FormField>
        <FormField id="ml-phone" label="Business phone" error={errors.phone?.message}>
          <Input {...field("phone")} type="tel" autoComplete="off" {...register("phone", { onChange: () => setDuplicate(null) })} />
        </FormField>
        <FormField id="ml-notes" label="Notes" error={errors.notes?.message} className="sm:col-span-2">
          <Textarea {...field("notes")} rows={3} {...register("notes")} />
        </FormField>
      </form>
    </Modal>
  );
}
