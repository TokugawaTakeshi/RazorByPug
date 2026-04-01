/* [ Temporary ] Will be available starting form version 1.9.0-alpha.2 */
export default function getOneEntryOfMap<Key, Value>(targetMap: ReadonlyMap<Key, Value>): [ Key, Value ] {
  return Array.from(targetMap.entries())[0];
}
