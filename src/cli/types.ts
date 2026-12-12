export interface CliArgs {
  command?: string;
  config?: string;
  theme?: string;
  output?: string;
  dist?: string;
  pdf?: boolean;
  epub?: boolean;
  help?: boolean;
  positionals: string[];
  title?: string;
  target?: string;
  synopsis?: string;
  port?: number;
  page?: number;
  range?: string;
  coords?: string;
  selector?: string;
  outputDir?: string;
  epubChapter?: string;
  feedback?: string;
  style?: string;
  routine?: string;
  clear?: boolean;
  memory?: string;
  file?: string;
  version?: boolean;
}
