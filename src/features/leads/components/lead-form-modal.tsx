"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Calculator } from "lucide-react";
import { useState } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CONTACT_ELIGIBILITY_LABELS, LEAD_SOURCE_LABELS, LEAD_STATUS_LABELS, PRIORITY_LABELS } from "@/config";
import { useLeadStore } from "@/store/leads.store";
import type { Lead } from "@/types";
import { CONTACT_ELIGIBILITIES, CURRENCIES, LEAD_STATUSES, PRIORITIES } from "../constants";
import { leadFormSchema, type LeadFormValues } from "../schemas/lead.schema";
import { findLeadDuplicate, leadToCandidate, type LeadDuplicateMatch } from "../services/lead-duplicates";
import { EMPTY_LEAD_FORM, formValuesToLeadInput, leadToFormValues } from "../services/lead-form";
import { calculateLeadScore } from "../services/lead-scoring";

export interface LeadFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Edit this lead; omit to add a new one. */
  lead?: Lead;
  onSaved?: (lead: Lead) => void;
}

const options = <K extends string>(keys: readonly K[], labels: Record<K, string>) => keys.map((value) => ({ value, label: labels[value] }));

export function LeadFormModal({ open, onOpenChange, lead, onSaved }: LeadFormModalProps) {
  const addLeads = useLeadStore((state) => state.addLeads);
  const updateLead = useLeadStore((state) => state.updateLead);
  const [duplicate, setDuplicate] = useState<LeadDuplicateMatch | null>(null);
  const defaults = lead ? leadToFormValues(lead) : EMPTY_LEAD_FORM;
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<LeadFormValues>({ resolver: zodResolver(leadFormSchema), defaultValues: defaults });

  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next) {
      reset(defaults);
      setDuplicate(null);
    }
  };

  const save = async (values: LeadFormValues, allowDuplicate: boolean) => {
    const input = formValuesToLeadInput(values, lead);
    const match = findLeadDuplicate(leadToCandidate(input), useLeadStore.getState().leads, lead?.id);
    if (match && !allowDuplicate) {
      setDuplicate(match);
      return;
    }
    const result = lead ? await updateLead(lead.id, input, { type: "lead_updated", title: "Lead details updated" }) : await addLeads([input]);
    if (!result.ok) {
      toast.error(result.error.message);
      return;
    }
    const saved = "created" in result.data ? result.data.created[0] : result.data;
    toast.success(lead ? "Lead updated" : `Added ${values.company}`);
    if (saved) onSaved?.(saved);
    close(false);
  };

  const field = (name: FieldPath<LeadFormValues>, hasHint = false) => ({
    id: `lf-${name}`,
    invalid: Boolean(errors[name]),
    "aria-describedby": errors[name] || hasHint ? `lf-${name}-description` : undefined,
  });
  const clearDuplicate = { onChange: () => setDuplicate(null) };

  const recalculate = () => {
    const values = getValues();
    const input = formValuesToLeadInput({ ...values, estimatedValue: Number(values.estimatedValue) || 0 }, lead);
    setValue("score", calculateLeadScore(input).score, { shouldValidate: true });
  };

  return (
    <Modal
      open={open}
      onOpenChange={close}
      size="xl"
      title={lead ? `Edit ${lead.company}` : "Add lead"}
      description="Only add public business contact details."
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
            <Button type="submit" form="lead-form" loading={isSubmitting}>
              {lead ? "Save changes" : "Add lead"}
            </Button>
          )}
        </>
      }
    >
      <form id="lead-form" noValidate onSubmit={handleSubmit((values) => save(values, false))} className="flex flex-col gap-6">
        {duplicate && (
          <Alert tone="warning" title="This looks like an existing lead">
            Matches “{duplicate.name}”: {duplicate.reason.toLowerCase()}. Save anyway only if it is a different business.
          </Alert>
        )}

        <fieldset className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <legend className="mb-3 text-sm font-semibold">Business</legend>
          <FormField id="lf-company" label="Business name" required error={errors.company?.message}>
            <Input {...field("company")} autoComplete="organization" data-autofocus {...register("company", clearDuplicate)} />
          </FormField>
          <FormField id="lf-industry" label="Industry" error={errors.industry?.message}>
            <Input {...field("industry")} placeholder="e.g. Healthcare" {...register("industry")} />
          </FormField>
          <FormField id="lf-website" label="Website" error={errors.website?.message}>
            <Input {...field("website")} type="url" inputMode="url" placeholder="https://" {...register("website", clearDuplicate)} />
          </FormField>
        </fieldset>

        <fieldset className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <legend className="mb-3 text-sm font-semibold">Contact</legend>
          <FormField id="lf-name" label="Contact person" error={errors.name?.message}>
            <Input {...field("name")} autoComplete="off" {...register("name")} />
          </FormField>
          <FormField id="lf-email" label="Public business email" error={errors.email?.message}>
            <Input {...field("email")} type="email" autoComplete="off" {...register("email", clearDuplicate)} />
          </FormField>
          <FormField id="lf-phone" label="Business phone" error={errors.phone?.message}>
            <Input {...field("phone")} type="tel" autoComplete="off" {...register("phone", clearDuplicate)} />
          </FormField>
          <FormField id="lf-contactEligibility" label="Contact eligibility" error={errors.contactEligibility?.message}>
            <Select {...field("contactEligibility")} options={options(CONTACT_ELIGIBILITIES, CONTACT_ELIGIBILITY_LABELS)} {...register("contactEligibility")} />
          </FormField>
        </fieldset>

        <fieldset className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <legend className="mb-3 text-sm font-semibold">Location</legend>
          <FormField id="lf-street" label="Address" error={errors.street?.message}>
            <Input {...field("street")} autoComplete="off" {...register("street")} />
          </FormField>
          <FormField id="lf-city" label="City" error={errors.city?.message}>
            <Input {...field("city")} autoComplete="off" {...register("city", clearDuplicate)} />
          </FormField>
          <FormField id="lf-state" label="State / region" error={errors.state?.message}>
            <Input {...field("state")} autoComplete="off" {...register("state")} />
          </FormField>
          <FormField id="lf-country" label="Country" required error={errors.country?.message}>
            <Input {...field("country")} autoComplete="off" {...register("country")} />
          </FormField>
        </fieldset>

        <fieldset className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <legend className="mb-3 text-sm font-semibold">Pipeline</legend>
          <FormField id="lf-status" label="Status" required error={errors.status?.message}>
            <Select
              {...field("status")}
              options={options(LEAD_STATUSES, LEAD_STATUS_LABELS)}
              {...register("status", {
                onChange: (event: { target: { value: string } }) => {
                  if (event.target.value === "do_not_contact") {
                    setValue("contactEligibility", "not_eligible");
                    setValue("nextFollowUpAt", "");
                  }
                },
              })}
            />
          </FormField>
          <FormField id="lf-source" label="Lead source" required>
            <Select {...field("source")} options={options(Object.keys(LEAD_SOURCE_LABELS) as (keyof typeof LEAD_SOURCE_LABELS)[], LEAD_SOURCE_LABELS)} {...register("source")} />
          </FormField>
          <FormField id="lf-priority" label="Priority" required>
            <Select {...field("priority")} options={options(PRIORITIES, PRIORITY_LABELS)} {...register("priority")} />
          </FormField>
          <FormField id="lf-score" label="Lead score" required error={errors.score?.message} hint="0–100">
            <div className="flex gap-2">
              <Input {...field("score", true)} type="number" inputMode="numeric" min={0} max={100} {...register("score", { valueAsNumber: true })} />
              <Button variant="outline" size="icon" onClick={recalculate} aria-label="Calculate score from lead data" title="Calculate from lead data">
                <Calculator className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </FormField>
          <FormField id="lf-estimatedValue" label="Estimated deal value" error={errors.estimatedValue?.message}>
            <Input {...field("estimatedValue")} type="number" inputMode="decimal" min={0} step={100} {...register("estimatedValue", { valueAsNumber: true })} />
          </FormField>
          <FormField id="lf-currency" label="Currency">
            <Select {...field("currency")} options={CURRENCIES.map((code) => ({ value: code, label: code }))} {...register("currency")} />
          </FormField>
          <FormField id="lf-recommendedService" label="Recommended service" error={errors.recommendedService?.message} className="sm:col-span-2">
            <Input {...field("recommendedService")} placeholder="e.g. Website redesign" {...register("recommendedService")} />
          </FormField>
          <FormField id="lf-lastContactedAt" label="Last contacted" error={errors.lastContactedAt?.message}>
            <Input {...field("lastContactedAt")} type="datetime-local" {...register("lastContactedAt")} />
          </FormField>
          <FormField id="lf-nextFollowUpAt" label="Next follow-up" error={errors.nextFollowUpAt?.message}>
            <Input {...field("nextFollowUpAt")} type="datetime-local" {...register("nextFollowUpAt")} />
          </FormField>
        </fieldset>

        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-3 text-sm font-semibold">Notes and tags</legend>
          <FormField id="lf-notes" label="Notes" error={errors.notes?.message}>
            <Textarea {...field("notes")} rows={3} {...register("notes")} />
          </FormField>
          <FormField id="lf-tags" label="Tags" error={errors.tags?.message} hint="Separate with commas">
            <Input {...field("tags", true)} placeholder="hot, referral" {...register("tags")} />
          </FormField>
        </fieldset>
      </form>
    </Modal>
  );
}
