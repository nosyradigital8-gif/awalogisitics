"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import Image from "next/image";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { z } from "zod";
import type { AppData, EntityKey } from "@/types";
import { entityFields, type FieldConfig } from "@/lib/entityConfig";
import { today } from "@/lib/format";

export type FormValues = Record<string, unknown>;
type Option = { value: string; label: string };
const EMPTY_FIELDS: FieldConfig[] = [];
function optionsFor(field: FieldConfig, data: AppData): Option[] {
  const byKey: Record<string, Option[]> = {
    customerId: data.customers.map((item) => ({ value: item.id, label: `${item.name} · ${item.business}` })),
    customerIds: data.customers.map((item) => ({ value: item.id, label: item.name })),
    goodIds: data.goods.map((item) => ({ value: item.id, label: `${item.reference} · ${item.description}` })),
    locationId: data.locations.map((item) => ({ value: item.id, label: `${item.name} · ${item.shelf}` })),
    containerId: data.containers.map((item) => ({ value: item.id, label: item.containerNo })),
    shipmentId: data.shipments.map((item) => ({ value: item.id, label: item.reference })),
    shipmentIds: data.shipments.map((item) => ({ value: item.id, label: item.reference })),
    driverId: data.drivers.map((item) => ({ value: item.id, label: item.name })),
    vehicleId: data.vehicles.map((item) => ({ value: item.id, label: `${item.plate} · ${item.type}` })),
    templateId: data.templates.map((item) => ({ value: item.id, label: item.name })),
  };
  return byKey[field.name] ?? (field.options ?? []).map((value) => ({ value, label: value }));
}
function buildSchema(fields: FieldConfig[], entity: EntityKey, initial?: FormValues) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const field of fields) {
    if (field.type === "multiselect") {
      let validator = z.array(z.string());
      if (field.required) validator = validator.min(1, `Select at least one ${field.label.toLowerCase()}.`);
      shape[field.name] = validator;
    } else if (field.type === "number") {
      const numberSchema = z.coerce.number({ message: `${field.label} must be a number.` });
      shape[field.name] = field.required ? numberSchema.min(1, `${field.label} must be greater than zero.`) : numberSchema.optional();
    } else if (field.type === "checkbox") {
      shape[field.name] = z.boolean().optional();
    } else {
      let validator = z.string();
      if (field.required) validator = validator.min(1, `${field.label} is required.`);
      if (field.type === "email") validator = validator.refine((value) => !value || /^\S+@\S+\.\S+$/.test(value), "Enter a valid email address.");
      shape[field.name] = validator;
    }
  }
  const schema = z.object(shape);
  if (entity !== "deliveries") return schema;
  return schema.superRefine((values, context) => {
    if (values.status !== "Delivered" || initial?.status === "Delivered") return;
    for (const [field, label] of [["recipient", "Recipient name"], ["notes", "Delivery notes"], ["signatureUrl", "Signature or delivery photo"]] as const) {
      if (typeof values[field] !== "string" || !values[field].trim()) context.addIssue({ code: z.ZodIssueCode.custom, path: [field], message: `${label} is required to confirm delivery.` });
    }
  });
}
function defaultValues(fields: FieldConfig[], initial?: FormValues): FormValues {
  return Object.fromEntries(fields.map((field) => {
    const existing = initial?.[field.name];
    if (existing !== undefined && existing !== null) return [field.name, existing];
    if (field.type === "multiselect") return [field.name, []];
    if (field.type === "checkbox") return [field.name, false];
    if (field.type === "date") return [field.name, today()];
    return [field.name, ""];
  }));
}

export function EntityForm({ entity, data, initial, onSubmit }: {
  entity: EntityKey; data: AppData; initial?: FormValues; onSubmit: (values: FormValues) => void;
}) {
  const fields = entityFields[entity] ?? EMPTY_FIELDS;
  const schema = useMemo(() => buildSchema(fields, entity, initial), [fields, entity, initial]);
  const defaults = useMemo(() => defaultValues(fields, initial), [fields, initial]);
  const form = useForm<FormValues>({ resolver: zodResolver(schema) as Resolver<FormValues>, defaultValues: defaults });
  const watchedValues = useWatch<FormValues>({ control: form.control });
  const [fileNames, setFileNames] = useState<Record<string, string>>({});
  const submit = (values: FormValues) => {
    const cleaned = { ...values };
    for (const field of fields) {
      if (field.type === "number" && (cleaned[field.name] === "" || cleaned[field.name] === undefined)) cleaned[field.name] = 0;
    }
    onSubmit(cleaned);
  };
  return <form id="entity-form" onSubmit={form.handleSubmit(submit)} noValidate>
    <div className="form-grid">
      {entity === "deliveries" && watchedValues.status === "Delivered" && initial?.status !== "Delivered" && <div className="form-field full"><div className="callout">To confirm delivery, enter the recipient, add delivery notes, and attach a signature or delivery photo.</div></div>}
      {fields.map((field) => {
        const error = form.formState.errors[field.name]?.message as string | undefined;
        const current = watchedValues[field.name];
        const common = { id: field.name, className: "form-control" };
        return <div key={field.name} className={`form-field${field.full ? " full" : ""}`}>
          {field.type !== "checkbox" && <label className="form-label" htmlFor={field.name}>{field.label}{field.required && <span className="required">*</span>}</label>}
          {field.type === "textarea" ? <textarea {...form.register(field.name)} {...common} rows={3} placeholder={`Enter ${field.label.toLowerCase()}`} />
            : field.type === "select" ? <select {...form.register(field.name)} {...common}>
              <option value="">Select {field.label.toLowerCase()}</option>{optionsFor(field, data).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
            : field.type === "multiselect" ? <select multiple {...form.register(field.name)} {...common} size={Math.min(5, Math.max(3, optionsFor(field, data).length > 4 ? 4 : optionsFor(field, data).length))} value={Array.isArray(current) ? current.map(String) : []} onChange={(event) => form.setValue(field.name, Array.from(event.currentTarget.selectedOptions).map((option) => option.value), { shouldValidate: true })}>
              {optionsFor(field, data).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
            : field.type === "checkbox" ? <label className="checkbox-row"><input type="checkbox" {...form.register(field.name)} />{field.label}</label>
            : field.type === "file" ? <>
              <input type="file" className="form-control" accept={field.accept} onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                if (!file) return;
                if (file.size > 1 * 1024 * 1024) { form.setError(field.name, { message: "Choose a file smaller than 1 MB." }); return; }
                const reader = new FileReader();
                reader.onload = () => { form.setValue(field.name, String(reader.result), { shouldDirty: true }); form.clearErrors(field.name); };
                reader.onerror = () => form.setError(field.name, { message: "The file could not be read. Try another file." });
                reader.readAsDataURL(file);
                setFileNames((previous) => ({ ...previous, [field.name]: file.name }));
              }} />
              {typeof current === "string" && current.startsWith("data:image/") && <Image className="preview-image" src={current} alt={`${field.label} preview`} width={78} height={78} unoptimized />}
              {fileNames[field.name] && <span className="form-help">Selected: {fileNames[field.name]}</span>}
            </>
            : <input {...form.register(field.name)} {...common} type={field.type ?? "text"} placeholder={field.type === "number" ? "0" : `Enter ${field.label.toLowerCase()}`} />}
          {field.helper && <span className="form-help">{field.helper}</span>}
          {error && <span className="form-error">{error}</span>}
        </div>;
      })}
    </div>
  </form>;
}
