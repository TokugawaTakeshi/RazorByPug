import InterimXML_CompatibleCodeNormalizer from "../../Source/InterimXML_CompatibleCodeNormalizer";

import Path from "path";
import FileSystem from "fs";
import minifyXML from "minify-xml";


export default function normalizeSyntaxAndFormatFromFile(targetFilePath: string): string {

  const initialStringifiedContent: string = FileSystem.

      readFileSync(
        Path.join(process.cwd(), "Tests", targetFilePath),
        "utf-8"
      ).

      replaceAll("\r", "");

  /* [ Approach ]
   * Basically, the XML-compatible code just out of Pug is minified, but for the maintainability purposes, the code
   *   samples are pre-formatted. */
  const minifiedContent: string = minifyXML(initialStringifiedContent);

  return InterimXML_CompatibleCodeNormalizer.normalize(minifiedContent);

}
