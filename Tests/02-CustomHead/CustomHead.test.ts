import Testing from "node:test";
import Assert from "assert";
import normalizeSyntaxAndFormatFromFile from "../Utils/normalizeSyntaxAndFormatFromFile";
import getExpectedFormattedCode from "../Utils/getExpectedFormattedCode";
import { Logger } from "@yamato-daiwa/es-extensions";


Testing.

    test(
      "CustomHead",
      (): void => {
         Assert.strictEqual(
           normalizeSyntaxAndFormatFromFile("02-CustomHead/CustomHead.test.xml"),
           getExpectedFormattedCode("02-CustomHead/CustomHead.test.expected.razor")
         );
      }
    ).

    catch(Logger.logPromiseError);
