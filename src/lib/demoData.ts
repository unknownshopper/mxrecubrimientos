export type DemoProduct = {
  id: string;
  sku: string;
  nombre: string;
  presentacion: string;
  unidad: string;
  categoria: string;
  marca: string;
  precio: number;
  stock: number;
  stockMinimo: number;
  descripcion?: string;
  imagenUrl?: string;
  fichaTecnicaUrl?: string;
};

export type DemoClient = {
  id: string;
  nombre: string;
  telefono: string;
  email?: string;
  tipo: "no_factura" | "factura";
  aliases?: string[];
  telefonoNorm?: string;
  rfc?: string;
  razonSocial?: string;
  regimenFiscal?: string;
  usoCfdi?: string;
  cpFiscal?: string;
  emailFacturacion?: string;
};

export const IVA_RATE = 0.16;

export const DEMO_DATA_VERSION = 4;

function makeId(prefix: string, n: number) {
  return `${prefix}${String(n).padStart(2, "0")}`;
}

function clampStock(n: number) {
  return Math.max(0, Math.floor(n));
}

function paintProducts(): DemoProduct[] {
  const marcas = ["Comex", "Berel", "DuPont"];
  const result: DemoProduct[] = [];
  let i = 1;

  for (const marca of marcas) {
    for (let idx = 1; idx <= 10; idx += 1) {
      const isInterior = idx % 2 === 0;
      const line = isInterior ? "Vinílica interior" : "Acrílica exterior";
      const presentacion = idx % 3 === 0 ? "Galón 4 L" : "Cubeta 19 L";
      const sku = `PIN-${marca.slice(0, 3).toUpperCase()}-${String(idx).padStart(2, "0")}`;
      const basePrice = presentacion.includes("19") ? 1450 : 420;
      const price = basePrice + (isInterior ? -120 : 180) + idx * 8;
      const stock = clampStock(12 - idx + (marca === "Comex" ? 2 : 0));
      result.push({
        id: makeId("pin", i),
        sku,
        nombre: `Pintura ${line}`,
        presentacion,
        unidad: presentacion.includes("19") ? "cubeta" : "galón",
        categoria: "Pinturas",
        marca,
        precio: price,
        stock,
        stockMinimo: 3,
      });
      i += 1;
    }
  }
  return result;
}

function impermeabilizantesProducts(): DemoProduct[] {
  const marcas = ["Sika", "Fester"];
  const nombres = [
    "Impermeabilizante acrílico 3 años",
    "Impermeabilizante acrílico 5 años",
    "Impermeabilizante acrílico 7 años",
  ];
  const result: DemoProduct[] = [];
  let i = 1;

  for (const marca of marcas) {
    for (let idx = 0; idx < 3; idx += 1) {
      const years = [3, 5, 7][idx];
      const sku = `IMP-${marca.slice(0, 3).toUpperCase()}-${years}A-19L`;
      const precio = 980 + years * 160 + (marca === "Fester" ? 40 : 0);
      result.push({
        id: makeId("imp", i),
        sku,
        nombre: nombres[idx],
        presentacion: "Cubeta 19 L",
        unidad: "cubeta",
        categoria: "Impermeabilizantes",
        marca,
        precio,
        stock: clampStock(6 - idx * 2),
        stockMinimo: 2,
      });
      i += 1;
    }
  }
  return result;
}

function adhesivosProducts(): DemoProduct[] {
  const marcas = ["Crest", "Cemix"];
  const variantes = [
    { nombre: "Adhesivo estándar", precio: 195 },
    { nombre: "Adhesivo para porcelanato", precio: 285 },
    { nombre: "Adhesivo flexible", precio: 330 },
  ];

  const result: DemoProduct[] = [];
  let i = 1;
  for (const marca of marcas) {
    for (let idx = 0; idx < 3; idx += 1) {
      const v = variantes[idx];
      const sku = `ADH-${marca.slice(0, 3).toUpperCase()}-${String(idx + 1).padStart(2, "0")}-20KG`;
      result.push({
        id: makeId("adh", i),
        sku,
        nombre: v.nombre,
        presentacion: "Saco 20 kg",
        unidad: "saco",
        categoria: "Adhesivos",
        marca,
        precio: v.precio + (marca === "Cemix" ? 15 : 0),
        stock: clampStock(14 - idx * 4),
        stockMinimo: 10,
      });
      i += 1;
    }
  }
  return result;
}

function microcementoProducts(): DemoProduct[] {
  const marcas = ["Topciment", "Sika"];
  const variantes = [
    { nombre: "Microcemento base", precio: 980 },
    { nombre: "Microcemento fino", precio: 1050 },
  ];

  const result: DemoProduct[] = [];
  let i = 1;
  for (const marca of marcas) {
    for (let idx = 0; idx < 2; idx += 1) {
      const v = variantes[idx];
      const sku = `MIC-${marca.slice(0, 3).toUpperCase()}-${String(idx + 1).padStart(2, "0")}-20KG`;
      result.push({
        id: makeId("mic", i),
        sku,
        nombre: v.nombre,
        presentacion: "Saco 20 kg",
        unidad: "saco",
        categoria: "Microcemento",
        marca,
        precio: v.precio + (marca === "Sika" ? -40 : 0),
        stock: clampStock(3 - idx),
        stockMinimo: 2,
      });
      i += 1;
    }
  }
  return result;
}

export const demoProducts: DemoProduct[] = [
  ...paintProducts(),
  ...impermeabilizantesProducts(),
  ...adhesivosProducts(),
  ...microcementoProducts(),
  {
    id: "chk01",
    sku: "CHK-KIT-10M2",
    nombre: "Chukum (kit)",
    presentacion: "Kit 10 m²",
    unidad: "kit",
    categoria: "Chukum",
    marca: "Chukum",
    precio: 2450,
    stock: 1,
    stockMinimo: 1,
  },
];

export const demoClients: DemoClient[] = [
  { id: "c1", nombre: "Público general", telefono: "", tipo: "no_factura", aliases: [] },
  {
    id: "c2",
    nombre: "Constructora del Sureste",
    telefono: "9991112233",
    email: "compras@constructorasur.mx",
    tipo: "factura",
    aliases: [],
    telefonoNorm: "9991112233",
    rfc: "COS990101AAA",
    razonSocial: "CONSTRUCTORA DEL SURESTE SA DE CV",
    regimenFiscal: "601 - General de Ley Personas Morales",
    usoCfdi: "G03 - Gastos en general",
    cpFiscal: "86000",
    emailFacturacion: "facturacion@constructorasur.mx",
  },
  {
    id: "c3",
    nombre: "Hotel Riviera",
    telefono: "9994445566",
    email: "admin@hotelriviera.mx",
    tipo: "factura",
    aliases: [],
    telefonoNorm: "9994445566",
    rfc: "HOR010203BBB",
    razonSocial: "HOTEL RIVIERA SA DE CV",
    regimenFiscal: "601 - General de Ley Personas Morales",
    usoCfdi: "G03 - Gastos en general",
    cpFiscal: "86000",
    emailFacturacion: "facturacion@hotelriviera.mx",
  },
];
