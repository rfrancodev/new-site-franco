import React from "react";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
}

/**
 * Card container sem efeito de tilt 3D.
 *
 * O tilt anterior (rotateX/rotateY de até ±12deg com preserve-3d) inclinava
 * o card durante o hover e chegava a cobrir o botão "Solicitar Projeto",
 * impedindo o clique. Agora o card é estático e apenas ganha sombra no
 * hover, garantindo que todos os botões dentro dele sejam sempre clicáveis.
 * A API (children, className, id) foi mantida para não tocar nos chamadores.
 */
export function TiltCard({ children, className = "", id }: TiltCardProps) {
  return (
    <div
      id={id}
      className={`w-full h-full transition-shadow duration-300 hover:shadow-2xl hover:shadow-emerald-500/10 ${className}`}
    >
      {children}
    </div>
  );
}
