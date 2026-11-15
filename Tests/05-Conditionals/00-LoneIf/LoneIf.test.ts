import Testing from "node:test";
import Assert from "assert";
import normalizeSyntaxAndFormatFromFile from "../../Utils/normalizeSyntaxAndFormatFromFile";
import getExpectedFormattedCode from "../../Utils/getExpectedFormattedCode";
import { Logger } from "@yamato-daiwa/es-extensions";


Testing.

    test(
      "CustomElements",
      (): void => {
         Assert.strictEqual(
           normalizeSyntaxAndFormatFromFile("05-Conditionals/00-LoneIf/LoneIf.test.pug"),
           getExpectedFormattedCode("05-Conditionals/00-LoneIf/LoneIf.test.expected.razor")
         );
      }
    ).

    catch(Logger.logPromiseError);
