import { useState } from "react";

/** 사진 자리. 사진이 없거나 불러오지 못하면 회색 칸에 이름을 보여 준다 */
export function Slot({ name, src, bare }: { name: string; src?: string; bare?: boolean }) {
  const [broken, setBroken] = useState(false);
  return (
    <div className="slot">
      {src && !broken ? <img src={src} alt={name} onError={() => setBroken(true)} /> : !bare && <span>{name} 이미지</span>}
    </div>
  );
}
