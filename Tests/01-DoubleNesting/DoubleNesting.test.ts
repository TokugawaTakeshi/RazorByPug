import Testing from "node:test";
import Assert from "assert";
import normalizeSyntaxAndFormatFromFile from "../Utils/normalizeSyntaxAndFormatFromFile";
import getExpectedFormattedCode from "../Utils/getExpectedFormattedCode";
import { Logger } from "@yamato-daiwa/es-extensions";


Testing.

    test(
      "DoubleNesting",
      (): void => {
         Assert.strictEqual(
           normalizeSyntaxAndFormatFromFile("01-DoubleNesting/DoubleNesting.test.xml"),
           getExpectedFormattedCode("01-DoubleNesting/DoubleNesting.test.expected.razor")
         );
      }
    ).

    catch(Logger.logPromiseError);
