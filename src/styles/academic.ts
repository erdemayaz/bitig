export const ACADEMIC_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,700;1,400&display=swap');
  
  @page {
    size: A4;
    margin: 3cm 3cm 3cm 3cm;
    @bottom-center {
      content: "- " counter(page) " -";
      font-family: 'EB Garamond', serif;
      font-size: 10pt;
      color: #000000;
    }
  }
  
  @page cover-page-layout {
    margin-top: 0;
    margin-bottom: 0;
    @bottom-center {
      content: none;
    }
  }

  @page toc-page-layout {
    @bottom-center {
      content: none;
    }
  }
  
  body {
    font-family: 'EB Garamond', Times, serif;
    font-size: 12pt;
    line-height: 1.5;
    color: #000000;
    background-color: #ffffff;
  }
  
  h1, h2, h3, h4, h5, h6 {
    font-family: 'EB Garamond', serif;
    color: #000000;
    font-weight: 700;
    page-break-after: avoid;
    break-after: avoid;
  }
  
  h1 {
    font-size: 24pt;
    text-align: center;
    margin-top: 6cm;
    margin-bottom: 2cm;
    page-break-before: always;
    break-before: page;
  }
  
  hr {
    display: none;
  }
  
  .section-header {
    text-align: center;
    margin-top: 6cm;
    margin-bottom: 2cm;
    page-break-before: always;
    break-before: page;
  }
  
  .section-number {
    font-family: 'EB Garamond', serif;
    font-size: 14pt;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #000000;
    margin-bottom: 0.5cm;
  }
  
  .section-header h1.section-title {
    font-size: 24pt;
    margin-top: 0;
    margin-bottom: 0;
    page-break-before: avoid;
    break-before: avoid;
  }
  
  h2 {
    font-size: 16pt;
    margin-top: 2cm;
    margin-bottom: 1cm;
    text-align: center;
    text-transform: uppercase;
    letter-spacing: 1px;
    border-bottom: 1px solid #000000;
    padding-bottom: 0.2cm;
  }
  
  h3 {
    font-size: 13pt;
    font-style: italic;
    margin-top: 1.5cm;
    margin-bottom: 0.8cm;
  }
  
  .page-break {
    page-break-before: always;
    break-before: page;
  }
  
  .cover-page {
    page: cover-page-layout;
    text-align: center;
    padding: 2cm !important;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    box-sizing: border-box;
  }
  
  .cover-title {
    font-size: 36pt;
    font-weight: 700;
    color: #000000;
    margin-bottom: 0.5cm;
    letter-spacing: 2px;
    page-break-before: avoid !important;
    break-before: avoid !important;
  }
  
  .cover-subtitle {
    font-size: 16pt;
    font-weight: 400;
    font-style: italic;
    color: #333333;
    margin-bottom: 1.5cm;
    border-bottom: none !important;
    padding-bottom: 0;
  }
  
  .cover-author {
    font-size: 14pt;
    font-weight: 700;
    color: #000000;
    margin-bottom: 2cm;
    letter-spacing: 1px;
  }
  
  .cover-description {
    font-size: 11pt;
    color: #333333;
    max-width: 12cm;
    line-height: 1.5;
    margin: 0 auto;
  }
  
  blockquote {
    font-family: 'EB Garamond', serif;
    font-style: italic;
    padding: 0 0 0 1.5cm;
    margin: 1.5em 0;
    color: #000000;
    line-height: 1.5;
    border-left: none;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  
  .mermaid {
    margin: 2.5em auto;
    display: block;
    text-align: center !important;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  
  ul, ol {
    margin-bottom: 1.2em;
    padding-left: 2em;
  }
  
  li {
    margin-bottom: 0.5em;
  }
  
  p {
    margin-bottom: 1.2em;
    text-align: justify;
    text-indent: 1cm;
    orphans: 3;
    widows: 3;
  }
  
  p:first-of-type {
    text-indent: 0;
  }
  
  .toc-page {
    page: toc-page-layout;
    page-break-before: always;
    break-before: page;
    padding-top: 2cm;
    box-sizing: border-box;
  }
  
  .toc-heading {
    font-size: 20pt;
    text-align: center;
    margin-bottom: 2cm;
    letter-spacing: 2px;
    color: #000000;
    text-transform: uppercase;
  }
  
  .toc-container {
    max-width: 14cm;
    margin: 0 auto;
  }
  
  .toc-section {
    margin-bottom: 1cm;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  
  .toc-section-title {
    font-size: 12pt;
    font-weight: 700;
    color: #000000;
    border-bottom: 1px solid #000000;
    padding-bottom: 0.1cm;
    margin-bottom: 0.3cm;
    text-transform: uppercase;
  }
  
  .toc-section-title a {
    text-decoration: none;
    color: #000000;
  }
  
  .toc-chapters {
    list-style: none;
    padding-left: 0.5em;
    margin-bottom: 0;
  }
  
  .toc-chapters li {
    font-size: 11pt;
    margin-bottom: 0.25cm;
    line-height: 1.4;
  }
  
  .toc-chapters li a {
    text-decoration: none;
    color: #000000;
  }
  
  .toc-chapters li a:hover {
    text-decoration: underline;
  }

  @page copyright-page-layout {
    @bottom-center {
      content: none;
    }
  }
  
  .copyright-page {
    page: copyright-page-layout;
    font-family: 'EB Garamond', serif;
    font-size: 11pt;
    color: #000000;
    text-align: left;
    max-width: 14cm;
    margin: 5cm auto 0 auto;
    line-height: 1.6;
    box-sizing: border-box;
    page-break-before: always;
    break-before: page;
  }
  .copyright-page-title {
    font-family: 'EB Garamond', serif;
    font-size: 14pt;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 1cm;
    color: #000000;
    border-bottom: none !important;
    padding-bottom: 0;
    text-align: left;
  }
  .copyright-book-title {
    font-weight: 700;
    margin-bottom: 0.1cm;
  }
  .copyright-book-subtitle {
    font-style: italic;
    margin-bottom: 0.2cm;
  }
  .copyright-book-author {
    margin-bottom: 1cm;
  }
  .copyright-details {
    font-size: 10.5pt;
    border-top: 1px solid #000000;
    padding-top: 0.5cm;
  }
  .copyright-statement {
    margin-bottom: 0.5cm;
  }
`;
