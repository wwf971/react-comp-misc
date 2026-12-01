// Material UI as the kit has it (README.md#material-ui-from-the-kit): a page that does not install
// @mui/material itself (a doc page of react-doc, a package of it) draws its own controls with these, so
// that one copy of Material UI and its theme draws every part of the page, the kit's and its own. An app
// with Material UI of its own (an Electron app) imports @mui/material and dedupes it instead.
export * from '@mui/material';
export { ThemeProvider, alpha, createTheme, styled, useTheme } from '@mui/material/styles';
