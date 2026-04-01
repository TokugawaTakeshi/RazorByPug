import FileSystem from "fs";
import Path from "path";


export default function getExpectedFormattedCode(targetFilePath: string): string {

  return FileSystem.

      readFileSync(
        Path.join(process.cwd(), "Tests", targetFilePath),
        "utf-8"
      ).

      replaceAll("\r", "").

      trim();

}
