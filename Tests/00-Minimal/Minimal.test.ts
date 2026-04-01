import Testing from "node:test";
import Assert from "assert";
import normalizeSyntaxAndFormatFromFile from "../Utils/normalizeSyntaxAndFormatFromFile";
import getExpectedFormattedCode from "../Utils/getExpectedFormattedCode";
import { Logger } from "@yamato-daiwa/es-extensions";


Testing.

    test(
      "Minimal",
      (): void => {
         Assert.strictEqual(
           normalizeSyntaxAndFormatFromFile("00-Minimal/Minimal.test.xml"),
           getExpectedFormattedCode("00-Minimal/Minimal.test.expected.razor")
         );
      }
    ).

    catch(Logger.logPromiseError);
