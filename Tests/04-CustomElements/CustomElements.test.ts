import Testing from "node:test";
import Assert from "assert";
import normalizeSyntaxAndFormatFromFile from "../Utils/normalizeSyntaxAndFormatFromFile";
import getExpectedFormattedCode from "../Utils/getExpectedFormattedCode";
import { Logger } from "@yamato-daiwa/es-extensions";


Testing.

    test(
      "CustomElements",
      (): void => {
         Assert.strictEqual(
           normalizeSyntaxAndFormatFromFile("04-CustomElements/CustomElements.test.xml"),
           getExpectedFormattedCode("04-CustomElements/CustomElements.test.expected.razor")
         );
      }
    ).

    catch(Logger.logPromiseError);
