import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import * as icons from "../src/ui/icons";

describe("íconos", () => {
  // sin tamaño propio, un ícono fuera de una caja que lo limite se estira a todo el ancho (pasó en Conversación, solo en iPhone)
  it.each(Object.entries(icons))("%s trae ancho y alto", (_, Icon) => {
    expect(renderToStaticMarkup(createElement(Icon as ComponentType))).toMatch(/^<svg [^>]*width="\d+" height="\d+"/);
  });
});
