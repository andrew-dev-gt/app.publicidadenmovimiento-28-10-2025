import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import NotFound from "@/app/not-found";

test("renders 404 page", () => {
  render(<NotFound />);
  const title = screen.getByText("404");
  const subtitle = screen.getByText("Página no encontrada");
  const homeLink = screen.getByText("Ir al inicio");

  expect(title).toBeInTheDocument();
  expect(subtitle).toBeInTheDocument();
  expect(homeLink).toBeInTheDocument();
});
