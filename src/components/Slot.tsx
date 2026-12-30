import { useState } from "react";

/** 한 번 불러온 사진은 다시 나올 때 기다리지 않고 바로 보여 준다 */
const loaded = new Set<string>();

/** 사진 자리. 사진이 없거나 불러오지 못하면 회색 칸에 이름을 보여 준다. 처음 불러온 사진은 회색 칸에서 서서히 나타난다 */
export function Slot({ name, src, bare, eager }: { name: string; src?: string; bare?: boolean; eager?: boolean }) {
  const [broken, setBroken] = useState(false);
  const [ready, setReady] = useState(() => !!src && loaded.has(src));
  const done = () => {
    loaded.add(src!);
    setReady(true);
  };
  return (
    <div className="slot">
      {src && !broken ? (
        <img
          src={src}
          alt={name}
          loading={eager || ready ? "eager" : "lazy"}
          className={ready ? undefined : "waiting"}
          onLoad={done}
          onError={() => setBroken(true)}
        />
      ) : (
        !bare && <span>{name} 이미지</span>
      )}
    </div>
  );
}
