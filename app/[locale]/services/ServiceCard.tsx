// app/en/services/ServiceCard.tsx
"use client";

import React from "react";
import Image from "next/image";
import type { Service } from "./servicesData";

interface ServiceCardProps {
  service: Service;
}

export default function ServiceCard({ service }: ServiceCardProps) {
  return (
    <a
      href={service.link ?? "#"}
      className="block p-6 bg-white rounded-xl shadow hover:shadow-lg transition"
    >
      {service.icon && (
        <div className="relative w-12 h-12 mb-4">
          <Image
            src={service.icon}
            alt={service.title}
            fill
            style={{ objectFit: "contain" }}
            priority
          />
        </div>
      )}
      <h2 className="text-xl font-semibold mb-2">{service.title}</h2>
      <p className="text-gray-600">{service.description}</p>
    </a>
  );
}
