import Testing from "node:test";
import Assert from "assert";
import normalizeSyntaxAndFormatFromFile from "../Utils/normalizeSyntaxAndFormatFromFile";
import getExpectedFormattedCode from "../Utils/getExpectedFormattedCode";
import { Logger } from "@yamato-daiwa/es-extensions";


Testing.

    test(
      "TypicalHTML_Body",
      (): void => {
         Assert.strictEqual(
           normalizeSyntaxAndFormatFromFile("03-TypicalHTML_Body/TypicalHTML_Body.test.xml"),
           getExpectedFormattedCode("03-TypicalHTML_Body/TypicalHTML_Body.test.expected.razor")
         );
      }
    ).

    catch(Logger.logPromiseError);
