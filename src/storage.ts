// この端末の localStorage への読み書き。どこにも送らない。

/** 記録がない、壊れている、保存が禁止されているときは null */
export function load(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 保存できない端末でも、ページを開いている間は記録を使える
  }
}
