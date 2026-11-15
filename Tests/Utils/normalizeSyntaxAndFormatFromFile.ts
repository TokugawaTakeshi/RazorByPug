import InterimXML_CompatibleCodeNormalizer from "../../Source/InterimXML_CompatibleCodeNormalizer";

import Path from "path";
import FileSystem from "fs";
import minifyXML from "minify-xml";
import Pug from "pug";


export default function normalizeSyntaxAndFormatFromFile(targetFilePath: string): string {

  let interimXML_CombatableCode: string;

  if (targetFilePath.endsWith(".pug")) {

    interimXML_CombatableCode =

        Pug.

            renderFile(Path.join(process.cwd(), "Tests", targetFilePath)).

            replaceAll("\r", "");

  } else {

    interimXML_CombatableCode =

        FileSystem.

            readFileSync(
              Path.join(process.cwd(), "Tests", targetFilePath),
              "utf-8"
            ).

            replaceAll("\r", "");

  }

  /* [ Approach ]
   * Basically, the XML-compatible code just out of Pug is minified, but for the maintainability purposes, the code
   *   samples are pre-formatted. */
  const minifiedContent: string = minifyXML(interimXML_CombatableCode);

  return InterimXML_CompatibleCodeNormalizer.normalize(minifiedContent);

}
