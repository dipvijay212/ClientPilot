"use client";

import { BookmarkPlus, RotateCcw, Search } from "lucide-react";
import { useWatch, type UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  BUSINESS_CATEGORIES,
  CATEGORY_LABELS,
  CONTACT_AVAILABILITY_LABELS,
  findCountry,
  findState,
  LOCATIONS,
  MAX_RESULT_OPTIONS,
  PROVIDER_OPTIONS,
  SERVICE_LABELS,
  TARGET_SERVICES,
  WEBSITE_AVAILABILITY_LABELS,
  WEBSITE_QUALITY_LABELS,
} from "../constants";
import type { LeadFinderFilters } from "../types";

export interface SearchFiltersFormProps {
  form: UseFormReturn<LeadFinderFilters>;
  onSearch: (filters: LeadFinderFilters) => void;
  onReset: () => void;
  onSaveFilters: () => void;
  isRunning: boolean;
}

const options = <K extends string>(labels: Record<K, string>) =>
  (Object.keys(labels) as K[]).map((value) => ({ value, label: labels[value] }));

export function SearchFiltersForm({ form, onSearch, onReset, onSaveFilters, isRunning }: SearchFiltersFormProps) {
  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = form;
  const country = useWatch({ control, name: "country" });
  const state = useWatch({ control, name: "state" });
  const states = findCountry(country)?.states ?? [];
  const cities = findState(country, state)?.cities ?? [];

  const describedBy = (id: string, hasMessage: boolean) => (hasMessage ? `${id}-description` : undefined);

  return (
    <Card as="section" aria-labelledby="lead-finder-filters-title">
      <form onSubmit={handleSubmit(onSearch)} noValidate>
        <CardHeader>
          <CardTitle id="lead-finder-filters-title">Search filters</CardTitle>
          <CardDescription>Choose an area and the kind of businesses you want to reach.</CardDescription>
        </CardHeader>
        <CardContent>
          <fieldset disabled={isRunning} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <legend className="sr-only">Lead search filters</legend>
            <FormField id="lf-country" label="Country" required error={errors.country?.message}>
              <Select
                id="lf-country"
                options={LOCATIONS.map((item) => ({ value: item.name, label: item.name }))}
                invalid={Boolean(errors.country)}
                aria-describedby={describedBy("lf-country", Boolean(errors.country))}
                {...register("country", {
                  onChange: () => {
                    setValue("state", "");
                    setValue("city", "");
                  },
                })}
              />
            </FormField>
            <FormField id="lf-state" label="State / region" error={errors.state?.message}>
              <Select
                id="lf-state"
                placeholder="All states"
                options={states.map((item) => ({ value: item.name, label: item.name }))}
                invalid={Boolean(errors.state)}
                aria-describedby={describedBy("lf-state", Boolean(errors.state))}
                {...register("state", { onChange: () => setValue("city", "") })}
              />
            </FormField>
            <FormField id="lf-city" label="City" error={errors.city?.message} hint={!state ? "Choose a state first" : undefined}>
              <Select
                id="lf-city"
                placeholder="All cities"
                options={cities.map((city) => ({ value: city, label: city }))}
                disabled={!state}
                invalid={Boolean(errors.city)}
                aria-describedby={describedBy("lf-city", Boolean(errors.city) || !state)}
                {...register("city")}
              />
            </FormField>
            <FormField id="lf-category" label="Business category">
              <Select
                id="lf-category"
                options={[{ value: "all", label: "All categories" }, ...BUSINESS_CATEGORIES.map((value) => ({ value, label: CATEGORY_LABELS[value] }))]}
                {...register("category")}
              />
            </FormField>
            <FormField id="lf-service" label="Target service">
              <Select
                id="lf-service"
                options={[{ value: "any", label: "Any service" }, ...TARGET_SERVICES.map((value) => ({ value, label: SERVICE_LABELS[value] }))]}
                {...register("targetService")}
              />
            </FormField>
            <FormField id="lf-website" label="Website availability">
              <Select id="lf-website" options={options(WEBSITE_AVAILABILITY_LABELS)} {...register("websiteAvailability")} />
            </FormField>
            <FormField id="lf-quality" label="Website quality">
              <Select
                id="lf-quality"
                options={[{ value: "any", label: "Any" }, ...options(WEBSITE_QUALITY_LABELS)]}
                {...register("websiteQuality")}
              />
            </FormField>
            <FormField id="lf-contact" label="Contact information">
              <Select id="lf-contact" options={options(CONTACT_AVAILABILITY_LABELS)} {...register("contactAvailability")} />
            </FormField>
            <FormField id="lf-min-score" label="Minimum lead score" error={errors.minScore?.message} hint="0–100">
              <Input
                id="lf-min-score"
                type="number"
                inputMode="numeric"
                min={0}
                max={100}
                step={5}
                invalid={Boolean(errors.minScore)}
                aria-describedby="lf-min-score-description"
                {...register("minScore", { valueAsNumber: true })}
              />
            </FormField>
            <FormField id="lf-max" label="Maximum results">
              <Select
                id="lf-max"
                options={MAX_RESULT_OPTIONS.map((value) => ({ value: String(value), label: `${value} results` }))}
                {...register("maxResults", { setValueAs: (value: string | number) => Number(value) })}
              />
            </FormField>
            <FormField id="lf-provider" label="Lead source" className="sm:col-span-2" hint="Demo mode uses fictional records; no external API is called.">
              <Select id="lf-provider" options={PROVIDER_OPTIONS} aria-describedby="lf-provider-description" {...register("provider")} />
            </FormField>
          </fieldset>
        </CardContent>
        <CardFooter className="flex-wrap justify-end">
          <Button variant="ghost" size="sm" onClick={onReset} disabled={isRunning}>
            <RotateCcw className="size-4" aria-hidden="true" />
            Reset
          </Button>
          <Button variant="outline" size="sm" onClick={onSaveFilters} disabled={isRunning}>
            <BookmarkPlus className="size-4" aria-hidden="true" />
            Save filters
          </Button>
          <Button type="submit" size="sm" loading={isRunning}>
            {!isRunning && <Search className="size-4" aria-hidden="true" />}
            {isRunning ? "Searching…" : "Search businesses"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
