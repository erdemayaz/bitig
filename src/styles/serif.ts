export const SERIF_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Merriweather:ital,wght@0,300;0,400;0,700;1,300&family=Montserrat:wght@400;500;700&display=swap');
  
  @page {
    size: A4;
    margin: 2.5cm 2.5cm 2.5cm 2.5cm;
    @bottom-center {
      content: counter(page);
      font-family: 'Montserrat', sans-serif;
      font-size: 9pt;
      color: #7f8c8d;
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
    font-family: 'Merriweather', Georgia, serif;
    font-size: 11pt;
    line-height: 1.65;
    color: #2c3e50;
    background-color: #ffffff;
  }
  
  h1, h2, h3, h4, h5, h6 {
    font-family: 'Montserrat', sans-serif;
    color: #1a252f;
    font-weight: 700;
    page-break-after: avoid;
    break-after: avoid;
  }
  
  h1 {
    font-size: 26pt;
    text-align: center;
    margin-top: 5cm;
    margin-bottom: 2cm;
    page-break-before: always;
    break-before: page;
    letter-spacing: 2px;
  }
  
  hr {
    display: none;
  }
  
  .section-header {
    text-align: center;
    margin-top: 5cm;
    margin-bottom: 2cm;
    page-break-before: always;
    break-before: page;
  }
  
  .section-number {
    font-family: 'Montserrat', sans-serif;
    font-size: 14pt;
    text-transform: uppercase;
    letter-spacing: 2px;
    color: #7f8c8d;
    margin-bottom: 0.5cm;
  }
  
  .section-header h1.section-title {
    font-size: 26pt;
    margin-top: 0;
    margin-bottom: 0;
    page-break-before: avoid;
    break-before: avoid;
  }
  
  h2 {
    font-size: 18pt;
    margin-top: 1.8cm;
    margin-bottom: 0.8cm;
    border-bottom: 2px solid #34495e;
    padding-bottom: 0.3cm;
  }
  
  h3 {
    font-size: 13pt;
    margin-top: 1.2cm;
    margin-bottom: 0.6cm;
    color: #34495e;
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
    font-size: 40pt;
    font-weight: 700;
    color: #2c3e50;
    margin-bottom: 0.5cm;
    letter-spacing: 5px;
    page-break-before: avoid !important;
    break-before: avoid !important;
  }
  
  .cover-subtitle {
    font-size: 18pt;
    font-weight: 400;
    color: #7f8c8d;
    margin-bottom: 1cm;
    border-bottom: none !important;
    padding-bottom: 0;
  }
  
  .cover-author {
    font-family: 'Montserrat', sans-serif;
    font-size: 16pt;
    font-weight: 500;
    color: #2c3e50;
    margin-bottom: 1.5cm;
    letter-spacing: 3px;
  }
  
  .cover-description {
    font-size: 12pt;
    font-style: italic;
    color: #7f8c8d;
    max-width: 14cm;
    line-height: 1.6;
    margin: 0 auto;
  }
  
  blockquote {
    font-family: 'Merriweather', serif;
    font-style: italic;
    background-color: #f8f9fa;
    border-left: 4px solid #2c3e50;
    padding: 15px 25px;
    margin: 2em 0;
    color: #34495e;
    line-height: 1.7;
    border-radius: 0 8px 8px 0;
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
    orphans: 3;
    widows: 3;
  }
  
  .toc-page {
    page: toc-page-layout;
    page-break-before: always;
    break-before: page;
    padding-top: 2cm;
    box-sizing: border-box;
  }
  
  .toc-heading {
    font-size: 22pt;
    text-align: center;
    margin-bottom: 1.5cm;
    letter-spacing: 3px;
    color: #2c3e50;
  }
  
  .toc-container {
    max-width: 16cm;
    margin: 0 auto;
  }
  
  .toc-section {
    margin-bottom: 1cm;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  
  .toc-section-title {
    font-family: 'Montserrat', sans-serif;
    font-size: 13pt;
    font-weight: 700;
    color: #2c3e50;
    border-bottom: 1.5px solid #34495e;
    padding-bottom: 0.1cm;
    margin-bottom: 0.3cm;
  }
  
  .toc-section-title a {
    text-decoration: none;
    color: #2c3e50;
  }
  
  .toc-chapters {
    list-style: none;
    padding-left: 0.5em;
    margin-bottom: 0;
  }
  
  .toc-chapters li {
    font-family: 'Merriweather', serif;
    font-size: 10.5pt;
    margin-bottom: 0.25cm;
    line-height: 1.4;
  }
  
  .toc-chapters li a {
    text-decoration: none;
    color: #34495e;
  }
  
  .toc-chapters li a:hover {
    color: #1a252f;
    text-decoration: underline;
  }

  @page copyright-page-layout {
    @bottom-center {
      content: none;
    }
  }
  
  .copyright-page {
    page: copyright-page-layout;
    font-family: 'Montserrat', sans-serif;
    font-size: 10pt;
    color: #7f8c8d;
    text-align: left;
    max-width: 14cm;
    margin: 5cm auto 0 auto;
    line-height: 1.6;
    box-sizing: border-box;
    page-break-before: always;
    break-before: page;
  }
  .copyright-page-title {
    font-family: 'Montserrat', sans-serif;
    font-size: 14pt;
    text-transform: uppercase;
    letter-spacing: 2px;
    margin-bottom: 1cm;
    color: #2c3e50;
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
    font-size: 9.5pt;
    border-top: 1px solid #bdc3c7;
    padding-top: 0.5cm;
  }
  .copyright-statement {
    margin-bottom: 0.5cm;
  }
`;
