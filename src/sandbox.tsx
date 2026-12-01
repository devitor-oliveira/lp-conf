import "@/styles/globals.scss";
import "@fontsource-variable/lora";
import "@fontsource-variable/source-sans-3";
import { domAnimation, LazyMotion } from "motion/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { SandboxApp } from "@/components/Sandbox/SandboxApp";

const root = document.getElementById("sandbox-root");

if (!root) throw new Error("Elemento raiz #sandbox-root não encontrado.");

createRoot(root).render(
  <StrictMode>
    <LazyMotion features={domAnimation} strict>
      <SandboxApp />
    </LazyMotion>
  </StrictMode>,
);
