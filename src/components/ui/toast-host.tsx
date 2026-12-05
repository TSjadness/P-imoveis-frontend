"use client";

import { X } from "@phosphor-icons/react";
import { createToaster, Toast } from "@skeletonlabs/skeleton-react";
import { Fragment, useEffect, useState } from "react";

import { registerToaster, type Toaster as ToasterStore } from "./toast";

const PLACEMENTS = {
  "bottom-center": "bottom",
  "top-right": "top-end",
  "bottom-right": "bottom-end",
} as const;

export type ToasterPosition = keyof typeof PLACEMENTS;

/** Parte pesada do aviso (Toast do Skeleton + Zag.js). Carregada sob demanda por `Toaster` em toast.tsx. */
export default function ToastHost({ position }: { position: ToasterPosition }) {
  const [toaster] = useState<ToasterStore>(() =>
    createToaster({ placement: PLACEMENTS[position], overlap: false, gap: 12 }),
  );

  useEffect(() => registerToaster(toaster), [toaster]);

  return (
    <Toast.Group toaster={toaster}>
      {(item) => (
        <Fragment key={item.id}>
          <Toast
            toast={item}
            className="w-[min(92vw,24rem)] rounded-sm shadow-[0_20px_40px_-20px_rgba(28,26,23,0.5)]"
          >
            <Toast.Message>
              <Toast.Title>{item.title}</Toast.Title>
              {item.description && (
                <Toast.Description>{item.description}</Toast.Description>
              )}
            </Toast.Message>
            <Toast.CloseTrigger aria-label="Fechar aviso">
              <X size={16} aria-hidden />
            </Toast.CloseTrigger>
          </Toast>
        </Fragment>
      )}
    </Toast.Group>
  );
}
