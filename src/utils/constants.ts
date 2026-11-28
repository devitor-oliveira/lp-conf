import aboutDeliveryImg from "@/assets/about-delivery.webp";
import aboutEncomendasImg from "@/assets/about-encomendas.webp";
import aboutPresentesImg from "@/assets/about-presentes.webp";
import cacauCerejaImg from "@/assets/menu-cacau-cereja.webp";
import caixaBotanica16Img from "@/assets/menu-caixa-botanica-16.webp";
import caixaDegustacao8Img from "@/assets/menu-caixa-degustacao-8.webp";
import citricoImperialImg from "@/assets/menu-citrico-imperial.webp";
import mesaEventosImg from "@/assets/menu-mesa-eventos.webp";
import pistacheSilvestreImg from "@/assets/menu-pistache-silvestre.webp";
import poteBanoffeeImg from "@/assets/menu-pote-banoffee.webp";
import poteFrutasVermelhasImg from "@/assets/menu-pote-frutas-vermelhas.webp";
import potePistacheImg from "@/assets/menu-pote-pistache.webp";

export const ABOUT_SERVICE_IMAGES = {
  delivery: aboutDeliveryImg,
  encomendas: aboutEncomendasImg,
  presentes: aboutPresentesImg,
} as const;

export const MENU_ITEM_IMAGES = {
  poteFrutasVermelhas: poteFrutasVermelhasImg,
  poteBanoffee: poteBanoffeeImg,
  potePistache: potePistacheImg,
  cacauCereja: cacauCerejaImg,
  citricoImperial: citricoImperialImg,
  pistacheSilvestre: pistacheSilvestreImg,
  caixaDegustacao8: caixaDegustacao8Img,
  caixaLuxo16: caixaBotanica16Img,
  loteEventos50: mesaEventosImg,
} as const;

export const ATELIER_CONTACT_INFO = {
  brandName: "Maison Flora — Alta Confeitaria",
  tagline: "Cacau agroecológico, botânica brasileira e confeitaria de tempo lento.",
  addressLine1: "Rua dos Pinheiros, 840 — Pinheiros",
  addressLine2: "São Paulo, SP • CEP 05422-001",
  hoursLabel: "Terça a Domingo, das 10h às 19h",
  email: "atendimento@maisonflora.com.br",
  instagramUrl: "https://instagram.com/maisonflora.atelier",
  instagramHandle: "@maisonflora.atelier",
  deliveryAppUrl: "https://www.ifood.com.br",
  deliveryAppLabel: "Pedir pelo iFood / App",
} as const;
