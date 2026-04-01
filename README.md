# Razor by Pug

The tools for the transpiling of a XML-compatible code originally from a Pug code to a Razor code.
Includes:

+ The Pug mixins for the writing of an initial code
+ The normalizer of interim XML compatible code to valid Razor code.

In that way, to get the output Razor code from the Pug code, it is required:

1. Write the initial Pug code according the [following conventions](#writing-of-the-initial-code)
2. Compile it to the interim XML-compatible code. The plain Pug compiler is enough.
3. Compile the interim XML-compatible code to final Razor code. 
   That is what this package does (see [Node.js API](#nodejs-api))

The [@yamato-daiwa/automation](https://www.npmjs.com/package/@yamato-daiwa/automation) can do second and third
  steps at once since version 0.9. 

The output code is formatted.


## Writing of the Initial Code
### Including of the Pug Mixins

Include the following file to each yor `razor.pug` file:

```
include [RELATIVE_PATH_TO]/node_modules/razor-by-pug/Mixins.pug
```

`[RELATIVE_PATH_TO]` will be depends on a position of parent directory of target `.pug`-file in relation
  to `node_modules` directory, usually `[RELATIVE_PATH_TO]` is something like `../../`. 


### Attributes
#### Dynamic Values

All dynamic values must be wrapped with double quotations to be correctly processed.

```pug
//- Do
<button aria-label="@buttonScreenreaderGuidance">✓</button>

//- Don't: is is the invalid Pug syntax
<button aria-label=@buttonScreenreaderGuidance>✓</button>
```


### At-attributes

The at-attributes like `@ref` are not XML-compatable.
Specify `at-` prefix instead of `@`:

```pug
// Do
button(
  type="submit"
  at-ref="@submittingButton"
)

// Don't: `@ref` is the invalid Pug syntax 
button(
  type="submit"
  @ref="@submittingButton"
)
```

### Mixins
#### <code>Body</code>

Corresponding to [`@Body` directive](https://learn.microsoft.com/en-us/aspnet/core/blazor/components/layouts?view=aspnetcore-10.0#create-a-layout-component).
No parameters, children nodes or usage variations.

<dl>
  <dt>Source Pug Code</dt>
  <dd><code>+Body</code></dd>
  <dt>Interim XML-compatible code</dt>
  <dd><code>&lt;Body&gt;&lt;/Body&gt;</code></dd>
  <dt>Output Razor Code</dt>
  <dd><code>@Body</code></dd>
</dl>


#### <code>inherits</code>

Corresponding to [`@inherits` directive](https://learn.microsoft.com/en-us/aspnet/core/mvc/views/razor?view=aspnetcore-10.0#inherits).
Must be specified with either fully qualified name of target class or a path to this class relative to project root
  (`/` separators and `.razor` or `razor.cs` filename extensions will be correctly processed).

<dl>
  <dt>Source Pug Code</dt>
  <dd><code>+inherits("Fully.Qualified.Name")</code></dd>
  <dt>Interim XML-compatible code</dt>
  <dd><code>&lt;inherits&gt;Fully.Qualified.Name&lt;/inherits&gt;</code></dd>
  <dt>Output Razor Code</dt>
  <dd><code>@inherits Fully.Qualified.Name</code></dd>
</dl>


#### <code>layout</code>

Corresponding to [`@layout` directive](https://learn.microsoft.com/en-us/aspnet/core/mvc/views/razor?view=aspnetcore-10.0#layout).
Must be specified with either fully qualified name of target class or a path to this class relative to project root
  (`/` separators and `.razor` or `razor.cs` filename extensions will be correctly processed).

<dl>
  <dt>Source Pug Code</dt>
  <dd><code>+layout("Layouts.Main.MainLayout")</code></dd>
  <dt>Interim XML-compatible code</dt>
  <dd><code>&lt;rbp-layout&gt;Layouts.Main.MainLayout&lt;/rbp-layout&gt;</code></dd>
  <dt>Output Razor Code</dt>
  <dd><code>@layout Layouts.Main.MainLayout</code></dd>
</dl>


#### <code>page</code>

Corresponding to [`@page` directive](https://learn.microsoft.com/en-us/aspnet/core/mvc/views/razor?view=aspnetcore-10.0#page).
Must be specific with a valid route.

<dl>
  <dt>Source Pug Code</dt>
  <dd><code>+page("/about")</code></dd>
  <dt>Interim XML-compatible code</dt>
  <dd><code>&lt;rbp-page&gt;/about&lt;/rbp-page&gt;</code></dd>
  <dt>Output Razor Code</dt>
  <dd><code>@page /about</code></dd>
</dl>


### <code>StyleSheetsFromAssets</code>

Used to generate the `link` with referencec to assets like:  

```cml
<link rel="stylesheet" href="@Assets["_content/MainApplication.Shared/layouts/AccessControlLayout.css"]" />
<link rel="stylesheet" href="@Assets["_content/MainApplication.Shared/pages/AccessControl/SigningInPage.css"]" />
```

Such syntax is not XML-compatible because including the nested quotes thus can not be retrieved from the pure Pug.
Ever [blazorfmt](https://www.nuget.org/packages/BlazorLore.Format.Cli/1.0.1) can't handle it.
At the same time, the external quotations are optional.

Instead, this mixin output `rbp-stylesheet` syntetic tag with `asset` attribute.

<dl>
  <dt>Source Pug Code</dt>
  <dd><pre><code>
+StyleSheetsFromAssets([
  "SampleApp.Shared/layouts/AccessControlLayout.css",
  "SampleApp.Shared/pages/AccessControl/SigningInPage.css"
])
  </code></pre></dd>
  <dt>Interim XML-compatible code</dt>
  <dd><pre><code>
&lt;rbp-stylesheet asset="_content/SampleApp.Shared/layouts/AccessControlLayout.css"&gt;&lt;/rbp-stylesheet&gt;
&lt;rbp-stylesheet asset="_content/SampleApp.Shared/pages/AccessControl/SigningInPage.css"&gt;&lt;/rbp-stylesheet&gt;
  </code></pre></dd>
  <dt>Output Razor Code</dt>
  <dd><pre><code>
&lt;link rel="stylesheet" href=@Assets["_content/SampleApp.Shared/layouts/AccessControlLayout.css"] /&gt;
&lt;link rel="stylesheet" href=@Assets["_content/SampleApp.Shared/pages/AccessControl/SigningInPage.css"] /&gt;
  </code></pre></dd>
</dl>


### <kbd>using</kbd>

The [@using directive](https://learn.microsoft.com/en-us/aspnet/core/mvc/views/razor?view=aspnetcore-10.0#using).
Accepts either string with a single fully qualified name or the array of such names. 

<dl>
  <dt>Source Pug Code</dt>
  <dd><pre><code>
+using([ 
  "YamatoDaiwa.Frontend.GUI_Components.Controls.Validatables.TextBox",
  "YamatoDaiwa.Frontend.GUI_Components.Controls.Buttons.Plain"
])
  </code></pre></dd>
  <dt>Interim XML-compatible code</dt>
  <dd><pre><code>
&lt;rbp-using&gt;YamatoDaiwa.Frontend.GUI_Components.Controls.Validatables.TextBox&gt;&lt;/rbp-using&gt;
&lt;rbp-using&gt;YamatoDaiwa.Frontend.GUI_Components.Controls.Buttons.Plain&gt;&lt;/rbp-using&gt;
  </code></pre></dd>
  <dt>Output Razor Code</dt>
  <dd><pre><code>
@using YamatoDaiwa.Frontend.GUI_Components.Controls.Validatables.TextBox
@using YamatoDaiwa.Frontend.GUI_Components.Controls.Buttons.Plain
  </code></pre></dd>
</dl>


## Node.js API
### `InterimXML_CompatibleCodeNormalizer` class

Has just one public member – the public static method which doing all work. 
Accepting the XML-compatable code and, optionally, the options, and returns the output Razor code.

#### `normalize` static method

```
(
  XML_CompatibleCode: string,
  options: Readonly<{ defaultEmptyLinesDirectives?: ReadonlyMap<string, number>; }>
): string
```

<dl>

  <dt>Parameters</dt>
  <dd>
    <dl>
      <dt><code>XML_CompatibleCode</code></dt>
      <dd>
        <dl>
          <dt>Type</dt>
          <dd><code>string</code></dd>
          <dt>Is Required</dt>
          <dd>Yes</dd>
          <dt>Description</dt>
          <dd>
            The interim XML compatible code. 
            If the source Pug code has been written according above conventions, the interim XML compatible code can
              be generated by plain Pug compiler.
          </dd>
        </dl>
      </dd>
      <dt><code>options</code></dt>
      <dd>
        <dl>
          <dt>Type</dt>
          <dd><code>object</code></dd>
          <dt>Is Required</dt>
          <dd>No</dd>
          <dt>Schema</dt>
          <dd><pre><code>{ defaultEmptyLinesDirectives: ReadonlyMap&lt;string, number&gt;; }</code></pre></dd>
          <dt>Properties</dt>
          <dd>
            <dl>
              <dt><code>defaultEmptyLinesDirectives</code></dt>
              <dd>
                <dl>
                  <dt>Type</dt>
                  <dd><code>Map</code></dd>
                  <dt>Keys</dt>
                  <dd>
                    Two tags names separated <code>|</code>, e.g. <code>tagA|tagB</code>
                      what means "between tag TagA and tag TagB".
                    Instad of the second tag, the wildcard "*" is suported what means any tag.
                  </dd>
                  <dt>Value</dt>
                  <dd>The number of lines between target tags</dd>
                  <dt>Description</dt>
                  <dd>The specification how to insert the empty line between the tags for readability.</dd>
                </dl>
              </dd>
            </dl>
          </dd>
        </dl>
      </dd>
    </dl>
  </dd>

</dl>
