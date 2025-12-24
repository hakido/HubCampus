// src/components/branding/HubLogo.jsx
import React from "react";
import logo from "../../assets/logos/TheHubCampus.png";

/**
 * HubLogo Component
 *
 * Props:
 *  - size: number (default 120)
 *  - style: additional inline styles
 *  - className: optional tailwind/custom classes
 */
export default function HubLogo({ size = 120, style = {}, className = "" }) {
  return (
    <img
      src={logo}
      alt="The Hub Campus "
      width={size}
      height="auto"
      className={className}
      style={{
        display: "block",
        objectFit: "contain",
        ...style,
      }}
    />
  );
}
