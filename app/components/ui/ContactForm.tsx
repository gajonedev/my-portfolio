"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { CheckCircle, Loader } from "lucide-react";
import { trackAcquisition } from "@/lib/analytics";
import { contactSchema, type ContactInput } from "@/lib/contact-schema";
import {
  contactServices,
  serviceFromPath,
  validService,
} from "@/lib/acquisition";
import { sendContact } from "@/app/actions/contact";
import { useTheme } from "@/lib/use-theme";
import WhatsAppButton from "./WhatsAppButton";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export default function ContactForm({
  className = "",
  initialService,
  initialSource,
}: {
  className?: string;
  initialService?: string;
  initialSource?: string;
}) {
  const id = useId();
  const theme = useTheme();
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      projectType: validService(initialService) || "a-definir",
      budget: "",
      deadline: "",
    },
  });
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [token, setToken] = useState("");
  const startedAt = useRef(0);
  const submittedAt = useRef(0);
  const source = useRef(initialSource || "/contact");
  const honeypot = useRef<HTMLInputElement>(null);
  const turnstileRef = useRef<TurnstileInstance>(null);
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
    source.current = initialSource || "/contact";
    if (!initialSource) {
      try {
        source.current = sessionStorage.getItem("contact-source") || "/contact";
      } catch {
        /* Storage is optional. */
      }
    }
    const inferred =
      validService(initialService) || serviceFromPath(source.current);
    if (inferred) setValue("projectType", inferred);
  }, [initialService, initialSource, setValue]);

  useEffect(() => {
    if (success) successRef.current?.focus();
  }, [success]);

  const onSubmit = async (data: ContactInput) => {
    setServerError(null);
    try {
      const res = await sendContact({
        ...data,
        source: source.current,
        company: honeypot.current?.value ?? "",
        elapsedMs: submittedAt.current - startedAt.current,
        token,
      });
      if (res.ok) {
        trackAcquisition("contact_success", {
          service: data.projectType,
          source: source.current,
        });
        setSuccess(true);
        reset();
      } else {
        setServerError(res.error);
      }
    } catch {
      setServerError(
        "La demande n’a pas pu être envoyée. Réessayez ou contactez-moi sur WhatsApp.",
      );
    } finally {
      turnstileRef.current?.reset();
      setToken("");
    }
  };

  if (success)
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className={`grid gap-4 content-center justify-items-start ${className}`}
      >
        <CheckCircle className="w-12 h-12 text-accent" strokeWidth={1.4} aria-hidden="true" />
        <h2 className="t-2">Votre message est bien parti</h2>
        <p className="lead">
          Merci. Je vous réponds dans les meilleurs délais pour parler de votre projet.
        </p>
      </div>
    );

  const error = (field: keyof ContactInput) =>
    errors[field] && (
      <span id={`${id}-${field}-error`} className="field-error">
        {errors[field]?.message}
      </span>
    );
  const control = (field: keyof ContactInput) => ({
    id: `${id}-${field}`,
    className: "input",
    "aria-invalid": !!errors[field],
    "aria-describedby": errors[field] ? `${id}-${field}-error` : undefined,
    ...register(field),
  });

  return (
    <form
      onSubmit={(event) => {
        submittedAt.current = Date.now();
        void handleSubmit(onSubmit)(event);
      }}
      className={`grid gap-6 ${className}`}
      noValidate
    >
      <div className="gap-3 grid mb-2">
        <h2 className="t-2">Décrivez votre projet</h2>
        <p className="lead">
          Avec vos mots. Vous n’avez pas besoin d’avoir déjà toutes les réponses.
        </p>
      </div>
      <div className="gap-6 grid md:grid-cols-2">
        <div className="field">
          <label htmlFor={`${id}-name`}>Nom complet</label>
          <input autoComplete="name" {...control("name")} />
          {error("name")}
        </div>
        <div className="field">
          <label htmlFor={`${id}-email`}>Adresse email</label>
          <input type="email" autoComplete="email" {...control("email")} />
          {error("email")}
        </div>
      </div>
      <div className="field">
        <label htmlFor={`${id}-projectType`}>Service souhaité</label>
        <select {...control("projectType")}>
          <option value="">Choisir un service</option>
          {contactServices.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
        {error("projectType")}
      </div>
      <div className="field">
        <label htmlFor={`${id}-message`}>Votre besoin</label>
        <textarea
          placeholder="Que voulez-vous rendre possible ? Qui utilisera le logiciel ?"
          rows={5}
          {...control("message")}
        />
        {error("message")}
      </div>
      <div className="gap-6 grid md:grid-cols-2">
        <div className="field">
          <label htmlFor={`${id}-budget`}>
            Budget indicatif <span className="field-hint">(facultatif)</span>
          </label>
          <select {...control("budget")}>
            <option value="">À définir</option>
            <option value="moins-650k">Moins de 650 000 FCFA</option>
            <option value="650k-1m">650 000 à 1 000 000 FCFA</option>
            <option value="1m-2m">1 à 2 millions FCFA</option>
            <option value="plus-2m">Plus de 2 millions FCFA</option>
          </select>
          {error("budget")}
        </div>
        <div className="field">
          <label htmlFor={`${id}-deadline`}>
            Échéance <span className="field-hint">(facultative)</span>
          </label>
          <select {...control("deadline")}>
            <option value="">À définir</option>
            <option value="1-mois">Dans le mois</option>
            <option value="1-3-mois">Dans 1 à 3 mois</option>
            <option value="plus-3-mois">Dans plus de 3 mois</option>
          </select>
          {error("deadline")}
        </div>
      </div>
      <input
        ref={honeypot}
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="left-[-9999px] absolute opacity-0 w-0 h-0"
      />
      {SITE_KEY ? (
        <div className="overflow-x-auto">
          <Turnstile
            ref={turnstileRef}
            siteKey={SITE_KEY}
            options={{ theme, size: "flexible" }}
            onSuccess={setToken}
            onExpire={() => setToken("")}
            onError={() => {
              setToken("");
              setServerError(
                "La vérification n’a pas abouti. Vous pouvez aussi me contacter sur WhatsApp.",
              );
            }}
          />
        </div>
      ) : (
        <p className="text-soft" role="status">
          Le formulaire est momentanément indisponible. Contactez-moi directement sur WhatsApp.
        </p>
      )}
      {serverError && (
        <p className="field-error" role="alert">
          {serverError}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <button type="submit" disabled={isSubmitting || !SITE_KEY || !token} className="btn">
          <span aria-hidden="true" className="btn-dot" />
          {isSubmitting ? (
            <>
              <Loader className="animate-spin btn-icon" aria-hidden="true" />
              Envoi…
            </>
          ) : (
            "Envoyer ma demande"
          )}
        </button>
        {(!SITE_KEY || serverError) && (
          <WhatsAppButton label="M’écrire sur WhatsApp" look="quiet" />
        )}
      </div>
      <p className="note">
        J’utilise ces informations pour vous répondre.{" "}
        <Link href="/politique-confidentialite" className="inline-link">
          Politique de confidentialité
        </Link>
      </p>
    </form>
  );
}
