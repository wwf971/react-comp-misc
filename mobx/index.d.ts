import type { ComponentType, ReactNode } from 'react';

export type PathSegment = {
  name: string;
  id?: string;
  [key: string]: unknown;
};

export type PathData = {
  segments: PathSegment[];
};

export function defaultParsePathStrToPathData(raw: string): PathData | null;
export function buildCanonicalPathStrFromSegs(
  segList: PathSegment[] | undefined,
  options: {
    addSlashBeforeFirstSeg: boolean;
    appendTrailingSlash: boolean;
    separator: string;
  }
): string;
export type PathChangeCommitHandler = (pathData: PathData) => Promise<boolean | void>;

export const FileIcon: ComponentType<any>;
export const DeleteIcon: ComponentType<any>;
export const SearchIcon: ComponentType<any>;
export const RefreshClockwise: ComponentType<any>;
export const RefreshCounterClockwise: ComponentType<any>;
export const RefreshIcon: ComponentType<any>;
export const InfoIcon: ComponentType<any>;
export const InfoIconWithTooltip: ComponentType<any>;
export const SuccessIcon: ComponentType<any>;
export const ErrorIcon: ComponentType<any>;
export const UploadIcon: ComponentType<any>;
export const BackIcon: ComponentType<any>;
export const ForwardIcon: ComponentType<any>;
export const LeftIcon: ComponentType<any>;
export const RightIcon: ComponentType<any>;
export const UpIcon: ComponentType<any>;
export const DownIcon: ComponentType<any>;
export const UpDownIcon: ComponentType<any>;
export const ChevronUp: ComponentType<any>;
export const ChevronDown: ComponentType<any>;
export const ChevronLeft: ComponentType<any>;
export const ChevronRight: ComponentType<any>;
export const ChevronUpDown: ComponentType<any>;
export const CollapseIconHorizontal: ComponentType<any>;
export const CollapseIconVertical: ComponentType<any>;
export const ExpandIconHorizontal: ComponentType<any>;
export const ExpandIconVertical: ComponentType<any>;
export const ExpandIcon: ComponentType<any>;
export const SortIconBidirection: ComponentType<any>;
export const SortIcon: ComponentType<any>;
export const EyeIcon: ComponentType<any>;
export const EyeOffIcon: ComponentType<any>;
export const CrossIcon: ComponentType<any>;
export const MaximizeIcon: ComponentType<any>;
export const RestoreIcon: ComponentType<any>;
export const CopyIcon: ComponentType<any>;
export const AddIcon: ComponentType<any>;
export const SpinningCircle: ComponentType<any>;
export const FolderIcon: ComponentType<any>;
export const EditIconNotepad: ComponentType<any>;
export const EditIcon: ComponentType<any>;
export const EditIconPen: ComponentType<any>;
export const PlusIcon: ComponentType<any>;
export const MinusIcon: ComponentType<any>;
export const DragIcon: ComponentType<any>;
export const SettingIcon: ComponentType<any>;
export const FilterIcon: ComponentType<any>;
export const FilterIconEnabled: ComponentType<any>;
export const PinIcon: ComponentType<any>;
export const PinIconEnabled: ComponentType<any>;
export const ThumbstackIcon: ComponentType<any>;
export const ThumbstackIconEnabled: ComponentType<any>;
export const FavoriteIcon: ComponentType<any>;
export const FavoriteIconEnabled: ComponentType<any>;
export const ThreeDotsIcon: ComponentType<any>;
export const ExternalLinkIcon: ComponentType<any>;
export const PdfIcon: ComponentType<any>;
export const CheckIcon: ComponentType<any>;
export const CalendarIcon: ComponentType<any>;
export const BoldIcon: ComponentType<any>;
export const ItalicIcon: ComponentType<any>;
export const UnderlineIcon: ComponentType<any>;
export const DeletelineIcon: ComponentType<any>;
export const TextColorIcon: ComponentType<any>;
export const BgColorIcon: ComponentType<any>;

export function get_local_timezone_int(...args: any[]): any;
export function format_date(...args: any[]): any;
export function get_cookie(...args: any[]): any;

export const MasterDetail: ComponentType<any>;
export const MasterDetailTab: ComponentType<any>;
export const MasterDetailSubTab: ComponentType<any>;
export const MasterDetailPanel: ComponentType<any>;
export const MasterDetailInfiLevel: ComponentType<any>;
export const MasterDetailInfiLevelTab: ComponentType<any>;
export const MasterDetailInfiLevelSubTab: ComponentType<any>;
export const MasterDetailInfiLevelPanel: ComponentType<any>;
export const TabsOnTop: ComponentType<any>;
export const TabsOnTopTab: ComponentType<any>;
export const TabsOnTopTabLabel: ComponentType<any>;
export const TabPanelDeferred: ComponentType<any>;

export const Login: ComponentType<any>;
export const AuthStatusButton: ComponentType<any>;
export type AccountMenuItem = {
  id: string;
  label?: ReactNode;
  isDisabled?: boolean;
  title?: string;
  comp?: ComponentType<any>;
  compProps?: Record<string, unknown>;
};
export type AccountMenuProps = {
  data?: {
    status?: 'signedIn' | 'signedOut' | 'expired' | 'loading';
    name?: string;
    detail?: string;
    itemList?: AccountMenuItem[];
  };
  config?: {
    signInLabel?: ReactNode;
    signInAgainLabel?: ReactNode;
    signOutLabel?: ReactNode;
    loadingLabel?: ReactNode;
    isSignOutOffered?: boolean;
    isDisabled?: boolean;
    title?: string;
    minWidth?: number;
    menuAlign?: 'left' | 'right';
    className?: string;
    buttonClassName?: string;
    menuClassName?: string;
    itemClassName?: string;
  };
  onEvent?: (eventType: 'signIn' | 'signOut' | 'itemClick' | 'openChange', eventData: any) => void;
};
export const AccountMenu: ComponentType<AccountMenuProps>;
export function accountInitialGet(name: string): string;
export function createAuthStore(config: {
  storageKey: string;
  autoLoginStorageKey?: string;
  endpoints?: {
    login?: string;
    tokenLogin?: string;
    temporaryToken?: string;
    logout?: string;
  };
  requestJsonData: (url: string, options?: RequestInit) => Promise<Record<string, unknown>>;
  loginSuccessMessage?: string;
  logoutSuccessMessage?: string;
}): any;
export type MessageBarStatus = 'idle' | 'loading' | 'success' | 'error' | 'info';
export type MessageBarContentItem = {
  id: string;
  type: 'text' | 'button' | 'custom' | string;
  text?: string;
  labelText?: string;
  buttonKind?: 'dismiss' | string;
  eventType?: string;
  eventData?: Record<string, unknown>;
  isDisabled?: boolean;
  compKey?: string;
  data?: Record<string, unknown>;
  config?: Record<string, unknown>;
  className?: string;
  heightSize?: 'sm' | 'md' | 'lg' | string;
};
export type MessageBarData = {
  messageState?: {
    status?: MessageBarStatus | string;
    messageText?: string;
  } | null;
  idleText?: string;
  contentItems?: MessageBarContentItem[];
};
export type MessageBarConfig = {
  isOneLine?: boolean;
  isPersistent?: boolean;
  isBusy?: boolean;
  idleText?: string;
  scrollLeft?: number;
  isTitleEnabled?: boolean;
  heightSize?: 'sm' | 'md' | 'lg' | string;
  className?: string;
  contentClassName?: string;
  buttonClassName?: string;
  getComp?: (item: MessageBarContentItem) => ComponentType<any> | null | undefined;
};
export type MessageBarEventData = {
  itemId?: string;
  itemData?: unknown;
  scrollLeft?: number;
  scrollLeftMax?: number;
  deltaX?: number;
  widthViewport?: number;
  widthContent?: number;
  [key: string]: unknown;
};
export type MessageBarProps = {
  data?: MessageBarData;
  config?: MessageBarConfig;
  onEvent?: (eventType: string, eventData: MessageBarEventData) => Promise<unknown> | unknown;
};
export const MessageBar: ComponentType<MessageBarProps>;
export type ConfigCustomControlProps = {
  item: ConfigItem;
  value?: unknown;
  itemPath: string[];
  itemPathText: string;
  compPath: string[];
  compPathText: string;
  componentPath: string[];
  componentPathText: string;
  isDisabled?: boolean;
  onValueChange?: (valueNext: unknown) => Promise<unknown> | unknown;
  [key: string]: unknown;
};
export type ConfigOption = string | {
  id?: string;
  value?: string;
  label?: ReactNode;
  labelText?: ReactNode;
  [key: string]: unknown;
};
export type ConfigItemType = 'group' | 'boolean' | 'string' | 'stringList' | 'number' | 'select' | 'enum' | 'tab' | 'tab-group' | 'subtab' | string;
export type ConfigItem = {
  id: string;
  type: ConfigItemType;
  label?: ReactNode;
  name?: ReactNode;
  description?: ReactNode;
  defaultValue?: unknown;
  options?: ConfigOption[];
  optionList?: ConfigOption[];
  children?: ConfigItem[];
  comp?: ComponentType<ConfigCustomControlProps> | ReactNode;
  compName?: string;
  compProps?: Record<string, unknown>;
  isFullWidth?: boolean;
  isFrameVisible?: boolean;
  isDisabled?: boolean;
  disabledReason?: string;
  isHidden?: boolean;
  // stringList: the text of the empty add row; entries kept unique (default true)
  placeholder?: string;
  isUnique?: boolean;
  // string, stringList: a warning for one value ('' for none), shown in a
  // slot that is always reserved
  valueWarningGet?: (text: string, item: ConfigItem) => string;
  [key: string]: unknown;
};
export type ConfigOperationState = {
  activeTabId?: string;
  activeSubtabId?: string;
  isLocked?: boolean;
  isEditable?: boolean;
  [key: string]: unknown;
};
export type ConfigPanelConfig = {
  compPath?: string[] | string;
  componentPath?: string[] | string;
  path?: string[] | string;
  items?: ConfigItem[];
  operationStateByPath?: Record<string, ConfigOperationState>;
  activeTabId?: string;
  activeSubtabId?: string;
  isLocked?: boolean;
  isEditable?: boolean;
  missingItemStrategy?: 'setDefault' | 'reportError' | 'ignore' | string;
  compResolveFn?: (compName: string, item: ConfigItem) => ComponentType<ConfigCustomControlProps> | null | undefined;
  getComp?: (itemOrCompName: ConfigItem | string, item?: ConfigItem) => ComponentType<ConfigCustomControlProps> | null | undefined;
  [key: string]: unknown;
};
export type ConfigPanelEventData = {
  compPath?: string[];
  compPathText?: string;
  componentPath?: string[];
  componentPathText?: string;
  itemPath?: string[];
  itemPathText?: string;
  tabPath?: string[];
  tabPathText?: string;
  subtabPath?: string[];
  subtabPathText?: string;
  valueId?: string;
  value?: unknown;
  tabId?: string;
  subtabId?: string;
  [key: string]: unknown;
};
export type ConfigPanelProps = {
  data?: Record<string, unknown>;
  config?: ConfigPanelConfig;
  onEvent?: (eventType: string, eventData: ConfigPanelEventData) => Promise<unknown> | unknown;
  configStruct?: ConfigPanelConfig;
  configValue?: Record<string, unknown>;
  onChangeAttempt?: (valueId: string | undefined, value: unknown, eventData: ConfigPanelEventData) => Promise<unknown> | unknown;
  missingItemStrategy?: 'setDefault' | 'reportError' | 'ignore' | string;
};
export const ConfigPanel: ComponentType<ConfigPanelProps>;
export const ConfigPanelWithTabs: ComponentType<ConfigPanelProps>;
export const ConfigPanelWithTabGroups: ComponentType<ConfigPanelProps>;
export const ConfigPanelWithSubtabs: ComponentType<ConfigPanelProps>;
export const PathBar: ComponentType<any>;
export type KeyValuesRowData = {
  id?: string | number;
  key?: unknown;
  value?: unknown;
  keyCompName?: string;
  valueCompName?: string;
  rowClassName?: string;
  [key: string]: unknown;
};
export type KeyValuesCompData = {
  rows?: KeyValuesRowData[];
  selectedRowId?: string | number | null;
};
export type KeyValuesCompConfig = {
  isEditable?: boolean;
  isKeyEditable?: boolean;
  isValueEditable?: boolean;
  alignCol?: boolean;
  keyColWidth?: string;
  keyColWidthEffective?: string | null;
  keyCellContentAlign?: 'left' | 'right' | 'center';
  isWrap?: boolean;
  isDividerDraggable?: boolean;
  selectionMode?: 'none' | 'single';
  compResolveFn?: (compName: string, context: Record<string, unknown>) => ComponentType<any> | null;
  rowIdResolveFn?: (row: KeyValuesRowData) => string | number | null;
};
export type KeyValuesCompProps = {
  data?: KeyValuesCompData | KeyValuesRowData[];
  config?: KeyValuesCompConfig;
  onEvent?: (eventType: string, eventData: Record<string, unknown>) => Promise<unknown> | unknown;
};
export const KeyValues: ComponentType<KeyValuesCompProps>;
export const KeyValuesComp: ComponentType<KeyValuesCompProps>;
export const MetadataKeyValues: ComponentType<MetadataKeyValuesProps>;
export const ButtonWithDropDown: ComponentType<ButtonWithDropDownProps>;
export type ValueCompEventResult = { code: number; message?: string; data?: unknown };
export type ValueCompOnEvent = (
  eventType: string,
  eventData: Record<string, unknown>
) => Promise<ValueCompEventResult | void> | ValueCompEventResult | void;
export type EditableValueObjectData = {
  value?: unknown;
  text?: ReactNode;
  style?: Record<string, unknown>;
  messageState?: {
    status?: 'idle' | 'loading' | 'success' | 'error' | string;
    messageText?: string;
  } | null;
  tooltipText?: string;
  index?: number;
  rowId?: string | number;
  field?: string;
  category?: string;
  configKey?: string;
  valueType?: 'text' | 'boolean' | string;
  isNotSet?: boolean;
};
export type EditableValueData = EditableValueObjectData | string | number | boolean | null;
export type EditableValueConfig = {
  configKey?: string;
  index?: number;
  rowId?: string | number;
  field?: string;
  category?: string;
  valueType?: 'text' | 'boolean' | string;
  isNotSet?: boolean;
  isEditable?: boolean;
  isExternalSubmitting?: boolean;
  isEditing?: boolean;
  errorDisplayMs?: number;
  isFocusOnEdit?: boolean;
  isEditIconVisible?: boolean;
  width?: number | string;
  className?: string;
  textClassName?: string;
  placeholder?: string;
  editElementRef?: unknown;
  commitRootRef?: unknown;
  renderText?: (text: string) => ReactNode;
  tooltipText?: string;
  messageConfig?: {
    isVisible?: boolean;
    textByStatus?: Record<string, string>;
    colorByStatus?: Record<string, string>;
  };
};
export type ValueOptionData = {
  value?: unknown;
  label?: ReactNode;
  description?: ReactNode;
  compName?: string;
  [key: string]: unknown;
};
export type SelectableValueData = EditableValueObjectData & {
  valuePending?: unknown;
  options?: ValueOptionData[];
};
export type SelectableValueConfig = EditableValueConfig & {
  getComp?: (compName: string, context?: Record<string, unknown>) => ComponentType<any> | null | undefined;
  optionCompNameField?: string;
};
export type SearchableValueConfig = EditableValueConfig & {
  getComp?: (compName: string, context?: Record<string, unknown>) => ComponentType<any> | null | undefined;
  searchItemCompNameField?: string;
  strictValidation?: boolean;
  searchDebounce?: number;
  validationDebounce?: number;
};
export type ValueCompProps<TData = EditableValueData, TConfig = EditableValueConfig> = {
  data?: TData;
  config?: TConfig;
  onEvent?: ValueCompOnEvent;
};
export const EditableValueComp: ComponentType<ValueCompProps>;
export const EditableValueWithInfo: ComponentType<ValueCompProps>;
export const SelectableValue: ComponentType<ValueCompProps<SelectableValueData, SelectableValueConfig>>;
export const SelectableValueComp: ComponentType<ValueCompProps<SelectableValueData, SelectableValueConfig>>;
export const SearchableValue: ComponentType<ValueCompProps<EditableValueData, SearchableValueConfig>>;
export const SearchableValueComp: ComponentType<ValueCompProps<EditableValueData, SearchableValueConfig>>;
export function createValueCompOnEvent(handlers?: {
  onUpdate?: (configKey: string | undefined, valueNext: unknown, eventData?: Record<string, unknown>) => Promise<unknown> | unknown;
  onAction?: (action: string, eventData?: Record<string, unknown>) => Promise<unknown> | unknown;
  onSearch?: (value: unknown, version: unknown, eventData?: Record<string, unknown>) => Promise<unknown> | unknown;
  onValidate?: (value: unknown, version: unknown, eventData?: Record<string, unknown>) => Promise<unknown> | unknown;
  onEditingChange?: (isEditing: boolean, eventData?: Record<string, unknown>) => void;
  onCancel?: (eventData?: Record<string, unknown>) => void;
}): ValueCompOnEvent;
export const PanelToggle: ComponentType<any>;
export const PanelDual: ComponentType<any>;
export type PanelSideOpenReason = 'toggle' | 'backdrop' | 'escape' | 'swipe' | 'app' | 'narrow' | 'wide' | string;
export type PanelSideOnEvent = (
  eventType: 'openChange' | 'narrowChange',
  eventData: { isOpen?: boolean; reason?: PanelSideOpenReason; isNarrow?: boolean; width?: number },
) => unknown;
export type PanelSideProps = {
  data?: { isOpen?: boolean; sideId?: string };
  config?: {
    mode?: 'auto' | 'inline' | 'drawer';
    narrowWidth?: number;
    side?: 'start' | 'end';
    sideWidth?: number | string;
    drawerWidth?: number | string;
    gap?: number | string;
    sideLabel?: string;
    sideId?: string;
    isOpenDefault?: boolean;
    isSwipeOff?: boolean;
    isFocusReturnOff?: boolean;
    className?: string;
    sideClassName?: string;
    mainClassName?: string;
    style?: Record<string, unknown>;
  };
  compSide?: ReactNode;
  children?: ReactNode;
  onEvent?: PanelSideOnEvent;
};
export const PanelSide: ComponentType<PanelSideProps>;
export type PanelSideContextValue = {
  isNarrow: boolean;
  isOpen: boolean;
  sideId: string;
  open: (reason?: PanelSideOpenReason) => void;
  close: (reason?: PanelSideOpenReason) => void;
  toggle: (reason?: PanelSideOpenReason) => void;
};
export const PanelSideContext: import('react').Context<PanelSideContextValue | null>;
export function usePanelSide(): PanelSideContextValue | null;
export type PanelSideToggleProps = {
  data?: { isOpen?: boolean; isNarrow?: boolean; sideId?: string };
  config?: {
    labelOpen?: string;
    labelClose?: string;
    title?: string;
    controlsId?: string;
    isDisabled?: boolean;
    className?: string;
    buttonClassName?: string;
  };
  children?: ReactNode;
  onEvent?: (eventType: 'openChange', eventData: { isOpen: boolean; reason: 'toggle' }) => unknown;
};
export const PanelSideToggle: ComponentType<PanelSideToggleProps>;
export const PanelSideIcon: ComponentType<{ size?: number; className?: string }>;
export type PanelSideStore = {
  isOpen: boolean;
  isNarrow: boolean;
  readonly isDrawerOpen: boolean;
  readonly sideId: string;
  open: () => void;
  close: () => void;
  toggle: () => void;
  handleEvent: (eventType: string, eventData?: Record<string, unknown>) => { code: number; message?: string };
};
export function createPanelSideStore(option?: { isOpen?: boolean; sideId?: string }): PanelSideStore;
export const PANEL_SIDE_NARROW_WIDTH_DEFAULT: number;
export function panelSideIsNarrowGet(option?: { width?: number; mode?: 'auto' | 'inline' | 'drawer'; narrowWidth?: number }): boolean;
export function panelSideSwipeIsClose(option?: { dx?: number; dy?: number; side?: 'start' | 'end'; isRtl?: boolean; distanceMin?: number }): boolean;
export type PanelTextLayout = {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
};
export type PanelTextData = {
  id?: string;
  title?: string;
  text?: string;
  tone?: string;
  isVisible?: boolean;
  layout?: PanelTextLayout;
  typeDelayMs?: number;
  typeIntervalMs?: number;
  typeStep?: number;
  content?: ReactNode;
  contentData?: Record<string, unknown>;
};
export type PanelTextConfig = {
  contentComp?: ComponentType<any>;
  contentConfig?: Record<string, unknown>;
  isTypeAnimated?: boolean;
  isPositionAbsolute?: boolean;
  isPopup?: boolean;
  isCloseVisible?: boolean;
  isExpandVisible?: boolean;
  isExpanded?: boolean;
  className?: string;
  bodyClassName?: string;
  popupLayoutClassName?: string;
  popupBackdropClassName?: string;
  textEmpty?: string;
};
export type PanelTextProps = {
  data?: PanelTextData;
  config?: PanelTextConfig;
  content?: ReactNode;
  headerTitleContent?: ReactNode;
  headerRightContent?: ReactNode;
  headerBottomContent?: ReactNode;
  popupCompanionContent?: ReactNode;
  popupLayoutRender?: (args: { panel: ReactNode; companionContent: ReactNode }) => ReactNode;
  children?: ReactNode;
  onEvent?: (eventType: string, eventData: Record<string, unknown>) => unknown;
};
export const PanelText: ComponentType<PanelTextProps>;
export const PanelPopup: ComponentType<any>;
export const JsonComp: ComponentType<any>;
export const JsonKeyValueComp: ComponentType<any>;
export const JsonListItemComp: ComponentType<any>;
export const JsonTextComp: ComponentType<any>;
export const JsonNumberComp: ComponentType<any>;
export const JsonBoolComp: ComponentType<any>;
export const JsonNullComp: ComponentType<any>;
export const JsonRaw: ComponentType<any>;
export const JsonContextProvider: ComponentType<any>;
export function useJsonContext(...args: any[]): any;
export * from './layout/json/typeConvert';
export type JsonCompMobxValueCompContext = {
  path: string;
  value: unknown;
  data: unknown;
  itemKey: string | number;
  valueType: string;
};

export type JsonCompMobxConfig = {
  compId?: string;
  isEditable?: boolean;
  isKeyEditable?: boolean;
  isValueEditable?: boolean;
  isDragMoveEnabled?: boolean;
  isDebug?: boolean;
  indentPx?: number;
  typeConversionBehavior?: string;
  getValueComp?: (context: JsonCompMobxValueCompContext) => ReactNode;
};

export type JsonCompMobxEventResult = { code: number; message?: string };

export type JsonCompMobxProps = {
  data?: unknown;
  config?: JsonCompMobxConfig;
  onEvent?: (eventType: string, eventData: { path: string; changeData: unknown }) => Promise<JsonCompMobxEventResult | void> | JsonCompMobxEventResult | void;
  store?: unknown;
};

export const JsonCompMobx: ComponentType<JsonCompMobxProps>;
export function createJsonCompMobxStore(...args: any[]): any;
export function createJsonSelectionOperationStore(...args: any[]): any;
export function createJsonDragOperationStore(...args: any[]): any;
export function createJsonOnEventAdapter(...args: any[]): any;

export function parseYamlToJson(...args: any[]): any;
export function parseJsonString(...args: any[]): any;
export function parseStringToJson(...args: any[]): any;
export function formatJson(...args: any[]): any;

export const Menu: ComponentType<MenuCompProps>;
export const MenuContext: ComponentType<MenuCompProps>;
export const MenuDropDown: ComponentType<MenuDropDownProps>;
export const MenuComp: ComponentType<MenuCompProps>;
export const DatabaseSetup: ComponentType<any>;
export const TableManage: ComponentType<any>;
export const BoolSlider: ComponentType<any>;
export type CopyButtonData = {
  text?: string;
};
export type CopyButtonConfig = {
  textGet?: () => Promise<string | null | undefined> | string | null | undefined;
  label?: string;
  labelDone?: string;
  labelFail?: string;
  isLabelShown?: boolean;
  title?: string;
  isDisabled?: boolean;
  className?: string;
  holdMs?: number;
  iconSize?: number;
};
export type CopyButtonProps = {
  data?: CopyButtonData;
  config?: CopyButtonConfig;
  onEvent?: (eventType: 'copyDone' | 'copyFail', eventData: { text?: string; message?: string }) => void;
};
export const CopyButton: ComponentType<CopyButtonProps>;
export type BentoGridConfig = {
  colWidth?: number;
  gap?: number;
  colCountMax?: number;
  isColWidthFixed?: boolean;
  align?: 'start' | 'center' | 'end';
  rowHeight?: number;
  isDense?: boolean;
  isItemFill?: boolean;
  className?: string;
};
export type BentoGridProps = {
  config?: BentoGridConfig;
  onEvent?: (eventType: 'colCountChange', eventData: { colCount: number }) => void;
  children?: any;
};
export const BentoGrid: ComponentType<BentoGridProps>;
/** a number, or by the columns there are: { [colCount]: span }, the span of the largest key not above them */
export type BentoSpan = number | Record<number, number>;
export type BentoItemProps = { colSpan?: BentoSpan; rowSpan?: BentoSpan; className?: string; children?: any };
export const BentoItem: ComponentType<BentoItemProps>;
export type NumValueData = {
  value?: number | string | null;
};
export type NumValueConfig = {
  min?: number;
  max?: number;
  step?: number;
  isDisabled?: boolean;
  /** default: center */
  align?: 'left' | 'center' | 'right';
  unitText?: string;
  className?: string;
};
export type NumValueProps = {
  data?: NumValueData;
  config?: NumValueConfig;
  onEvent?: (eventType: string, eventData: Record<string, unknown>) => Promise<unknown> | unknown;
};
export const NumValue: ComponentType<NumValueProps>;
export type SegmentedControlSegmentData = {
  value?: string | number | boolean;
  labelText?: string;
  compName?: string;
  [key: string]: unknown;
};
export type SegmentedControlData = {
  valueSelected?: string | number | boolean | null;
  segList?: SegmentedControlSegmentData[];
};
export type SegmentedControlConfig = {
  isDisabled?: boolean;
  isInitialAnimationEnabled?: boolean;
  colorHighlight?: string;
  widthModeSegment?: 'auto' | 'equal';
  durationTransitionMs?: number;
  compResolveFn?: (compName: string) => ComponentType<any> | null;
  classNameTrack?: string;
};
export type SegmentedControlProps = {
  data?: SegmentedControlData;
  config?: SegmentedControlConfig;
  onEvent?: (eventType: string, eventData: Record<string, unknown>) => Promise<unknown> | unknown;
};
export const SegmentedControl: ComponentType<SegmentedControlProps>;
export type ColorPickerModeOption = {
  value: string;
  label: string;
};
export type ColorPickerSwatchCell = {
  row: number;
  col: number;
  value?: string | null;
  label?: string;
};
export type ColorPickerSwatchGrid = {
  rowCount?: number;
  colCount?: number;
  cells?: ColorPickerSwatchCell[];
};
export type ColorPickerData = {
  modeOptions?: ColorPickerModeOption[];
  swatchGrid?: ColorPickerSwatchGrid;
};
export type ColorPickerConfig = {
  modeCurrent?: string;
  hue?: number;
  saturation?: number;
  value?: number;
  alpha?: number;
  colorCurrentValue?: string;
  colorCurrentCss?: string;
  hueColorHex?: string;
  isSwatchGapShown?: boolean;
  swatchCellShape?: 'square' | 'circle';
};
export type ColorPickerProps = {
  data?: ColorPickerData;
  config?: ColorPickerConfig;
  onEvent?: (eventType: string, eventData: Record<string, unknown>) => Promise<unknown> | unknown;
};
export const ColorPicker: ComponentType<ColorPickerProps>;
export const ColorPickerStore: new (...args: any[]) => any;
export function createColorPickerStore(...args: any[]): any;
export const colorPickerModeOptions: ColorPickerModeOption[];
export const swatchGridDefault: ColorPickerSwatchGrid;
export type PropEditorDirectItemCheckboxData = {
  isChecked?: boolean;
  isDisabled?: boolean;
  isEffectDisabled?: boolean;
  title?: string;
  ariaLabel?: string;
  [key: string]: unknown;
};
export type PropEditorLeadingControlBase = {
  id: string;
  type: string;
  title?: string;
  ariaLabel?: string;
  isDisabled?: boolean;
  className?: string;
  [key: string]: unknown;
};
export type PropEditorDragLeadingControl = PropEditorLeadingControlBase & {
  type: 'drag';
};
export type PropEditorCheckboxLeadingControl = PropEditorLeadingControlBase & {
  type: 'checkbox';
  data?: PropEditorDirectItemCheckboxData;
};
export type PropEditorActionLeadingControl = PropEditorLeadingControlBase & {
  type: 'action';
  actionId?: string;
  iconName?: string;
  iconCompName?: string;
  kind?: string;
  label?: string;
};
export type PropEditorCustomLeadingControl = PropEditorLeadingControlBase & {
  type: 'custom';
  compName: string;
  data?: Record<string, unknown>;
  config?: Record<string, unknown>;
};
export type PropEditorLeadingControl =
  | PropEditorDragLeadingControl
  | PropEditorCheckboxLeadingControl
  | PropEditorActionLeadingControl
  | PropEditorCustomLeadingControl
  | PropEditorLeadingControlBase;
export type PropEditorDirectItemAction = {
  id: string;
  actionId?: string;
  iconName?: string;
  iconCompName?: string;
  kind?: string;
  title?: string;
  label?: string;
  ariaLabel?: string;
  isDisabled?: boolean;
  [key: string]: unknown;
};
export type PropEditorDirectNodeFields = {
  checkboxData?: PropEditorDirectItemCheckboxData;
  actionList?: PropEditorDirectItemAction[];
  leadingControlList?: PropEditorLeadingControl[];
};
export type PropEditorPropertyNode = PropEditorDirectNodeFields & {
  id: string;
  type?: 'property';
  propertyId?: string;
  label?: string;
  valueType?: string;
  displayType?: string;
  optionList?: Record<string, unknown>[];
  valueCompName?: string;
  [key: string]: unknown;
};
export type PropEditorGroupNode = PropEditorDirectNodeFields & {
  id: string;
  type: 'group';
  label: string;
  isCollapsible?: boolean;
  isChildrenDraggable?: boolean;
  headerRight?: Record<string, unknown>;
  children?: PropEditorNode[];
  [key: string]: unknown;
};
export type PropEditorData = {
  levelLeftSelectedId?: string;
  levelTopSelectedId?: string;
  levelLeftList?: PropEditorNode[];
  levelTopList?: PropEditorNode[];
  panelList?: PropEditorNode[];
  propertyById?: Record<string, unknown>;
  dragStateByGroupPath?: Record<string, unknown>;
  [key: string]: unknown;
};
export type PropEditorCustomItemNode = PropEditorDirectNodeFields & {
  id: string;
  type: 'custom';
  compName: string;
  data?: Record<string, unknown>;
  config?: Record<string, unknown>;
  className?: string;
  children?: PropEditorNode[];
};
export type PropEditorNode = PropEditorPropertyNode | PropEditorGroupNode | PropEditorCustomItemNode | Record<string, unknown>;
export type PropEditorConfig = {
  titleText?: string;
  width?: string;
  embeddedWidth?: number;
  popupWidth?: number;
  isLevelLeftShown?: boolean;
  isLevelTopShown?: boolean;
  isReadOnly?: boolean;
  isEditable?: boolean;
  keyColWidth?: string | number;
  keyColMinWidth?: string;
  keyColMaxWidth?: string;
  isDividerDraggable?: boolean;
  isGroupCollapsible?: boolean;
  requestTimeoutMs?: number;
  groupCollapsedByPath?: Record<string, boolean>;
  getComp?: (compName: string, context?: Record<string, unknown>) => ComponentType<any> | null;
  serverSimulation?: Record<string, unknown>;
  [key: string]: unknown;
};
export type PropEditorProps = {
  data?: PropEditorData;
  config?: PropEditorConfig;
  onEvent?: (eventType: string, eventData: Record<string, unknown>) => Promise<unknown> | unknown;
};
export const PropEditor: ComponentType<PropEditorProps>;
export const PropEditorStore: new (...args: any[]) => any;
export function createPropEditorDemoStore(...args: any[]): any;
export const FolderBody: ComponentType<any>;
export const CellDropdown: ComponentType<CellDropdownProps>;
export type TreeViewItemData = {
  id: string;
  text?: ReactNode;
  name?: ReactNode;
  isLeaf?: boolean;
  isExpanded?: boolean;
  childrenIds?: string[];
  childrenLoadState?: 'loaded' | 'loading' | 'load-failed' | string;
  childrenErrorMessage?: string;
  [key: string]: unknown;
};
export type TreeViewDropInfo = {
  type: 'before' | 'after' | 'under';
  itemParentId?: string | null;
  itemBeforeId?: string | null;
  itemAfterId?: string | null;
};
export type TreeViewDragState = {
  isDragged: boolean;
  isDragHovered: boolean;
  isInsertBefore: boolean;
  isInsertAfter: boolean;
  isInsertUnder: boolean;
  isDropAllowed: boolean;
};
export type TreeViewProps = {
  data?: {
    itemRootIds?: string[];
    itemDataById?: Record<string, TreeViewItemData>;
    itemSelectedId?: string | null;
  };
  config?: {
    className?: string;
    indentPx?: number;
    isToggleExpandOnItemClick?: boolean;
    isItemDragEnabled?: boolean;
    getItemComp?: (itemData: TreeViewItemData) => ComponentType<any> | null | undefined;
    getItemRowClassName?: (itemData: TreeViewItemData) => string;
    getIsItemDraggable?: (itemData: TreeViewItemData) => boolean;
    getItemDropStatus?: (context: {
      itemId: string;
      itemData?: TreeViewItemData | null;
      targetItemId: string;
      targetItemData?: TreeViewItemData | null;
      drop: TreeViewDropInfo;
    }) => boolean | { isDropAllowed?: boolean };
  };
  onEvent?: (eventType: string, eventData: Record<string, unknown>) => Promise<unknown> | unknown;
};
export const TreeView: ComponentType<TreeViewProps>;

export type ScrollHorizontalData = {
  scrollLeft?: number;
  content?: ReactNode;
};

export type ScrollHorizontalConfig = {
  className?: string;
  classNameViewport?: string;
  classNameTrack?: string;
  commitDelayMs?: number;
  isWheelPropagationStopped?: boolean;
  ariaLabel?: string;
};

export type ScrollHorizontalProps = {
  data?: ScrollHorizontalData;
  config?: ScrollHorizontalConfig;
  onEvent?: (eventType: string, eventData: Record<string, unknown>) => unknown;
};

export const ScrollHorizontal: ComponentType<ScrollHorizontalProps>;

// LaneLabel: the label of a lane of a scrolled list, kept readable while the list
// scrolls (mobx/layout/lane-label/): centered in the view while its lane spans it,
// at its own place while seen there, else a small indicator with an arrow
export type LaneLabelData = {
  text?: string;
  content?: ReactNode;
};

export type LaneLabelConfig = {
  isTextVertical?: boolean;
  className?: string;
  arrowSize?: number;
};

export type LaneLabelProps = {
  data?: LaneLabelData;
  config?: LaneLabelConfig;
};

export const LaneLabel: ComponentType<LaneLabelProps>;

export type LaneLabelPlacementConfig = {
  visibleRatioNaturalMin?: number;
  visibleRatioIndicatorMax?: number;
  indicatorGap?: number;
};

export type LaneLabelFollowConfig = LaneLabelPlacementConfig & {
  viewportInsetTop?: number;
  viewportInsetBottom?: number;
};

export type LaneLabelPlacementMode = 'center' | 'natural' | 'indicator' | 'outside';

export type LaneLabelPlacement = {
  mode: LaneLabelPlacementMode;
  labelShift: number;
  indicatorSide: 'top' | 'bottom' | '';
  indicatorOffset: number;
  visibleRatio: number;
};

export const laneLabelPlacementConfigDefault: Readonly<Required<LaneLabelPlacementConfig>>;
export function getLaneLabelPlacement(
  geometry: { viewportTop: number; viewportBottom: number; laneTop: number; laneBottom: number; labelSize: number; indicatorSize: number },
  config?: LaneLabelPlacementConfig,
  modePrevious?: LaneLabelPlacementMode | '',
): LaneLabelPlacement;
export function createLaneLabelFollow(elScroll: HTMLElement, config?: LaneLabelFollowConfig): { update: () => void; dispose: () => void };
export function useLaneLabelFollow(config?: LaneLabelFollowConfig & { isEnabled?: boolean }): (elScroll: HTMLElement | null) => void;

export type ToolbarGroupData = {
  id: string;
  labelText?: string;
  labelDetailText?: string;
  labelBottomText?: string;
  labelBottomTitle?: string;
  labelBottomAlign?: 'left' | 'right';
  content?: ReactNode;
  contentAside?: ReactNode | false | null;
  ariaLabel?: string;
  className?: string;
  classNameLabel?: string;
  classNameContent?: string;
  classNameContentAside?: string;
  classNameLabelBottom?: string;
};

export type ToolbarData = {
  groupList?: ToolbarGroupData[];
  scrollLeft?: number;
  toolbarState?: { scrollLeft?: number };
};

export type ToolbarConfig = {
  isThin?: boolean;
  isGroupHeaderVisible?: boolean;
  bottomLabelEdgeGapPx?: number;
  scrollCommitDelayMs?: number;
  isWheelPropagationStopped?: boolean;
  className?: string;
  classNameOuter?: string;
  classNameTrack?: string;
  ariaLabel?: string;
};

export type ToolbarProps = {
  data?: ToolbarData;
  config?: ToolbarConfig;
  onEvent?: (eventType: string, eventData: Record<string, unknown>) => unknown;
};

export const Toolbar: ComponentType<ToolbarProps>;
export const ItemList: ComponentType<ItemListProps>;
export const ItemTree: ComponentType<ItemTreeProps>;
export const HtmlRender: ComponentType<any>;
export const DateSelector: ComponentType<any>;
export const DateView: ComponentType<any>;
export const Radar: ComponentType<any>;

export type TimelineLinearStatusKind =
  | 'idle'
  | 'waiting'
  | 'pending'
  | 'running'
  | 'active'
  | 'done'
  | 'ok'
  | 'success'
  | 'warning'
  | 'error';

export type TimelineLinearMetaRow = {
  id?: string;
  key?: string;
  label?: string;
  value?: unknown;
};

export type TimelineLinearItem = {
  id?: string;
  titleText?: string;
  title?: string;
  subtitleText?: string;
  subtitle?: string;
  timeText?: string;
  statusKind?: TimelineLinearStatusKind | string;
  status?: TimelineLinearStatusKind | string;
  isClickable?: boolean;
  isActive?: boolean;
  isMuted?: boolean;
  contentType?: string;
  contentData?: Record<string, unknown>;
  messageText?: string;
  message?: string;
  metaList?: TimelineLinearMetaRow[];
  rowList?: TimelineLinearMetaRow[];
  animationPhase?: string;
  lineAnimationPhase?: string;
};

export type TimelineLinearEventHandler = (
  eventType: string,
  eventData: { itemId?: string; itemIndex?: number },
) => unknown;

export interface TimelineLinearCardContentArgs {
  itemData: TimelineLinearItem;
  itemIndex: number;
  config?: TimelineLinearConfig;
  onEvent?: TimelineLinearEventHandler;
}

export interface TimelineLinearConfig {
  className?: string;
  emptyText?: string;
  isScrollBottomOnAdd?: boolean;
  isSmoothScroll?: boolean;
  renderCardContent?: (args: TimelineLinearCardContentArgs) => ReactNode;
  rendererByContentType?: Record<string, (args: TimelineLinearCardContentArgs) => ReactNode>;
}

export type TimelineLinearData = {
  itemList?: TimelineLinearItem[];
  scrollKey?: string | number;
  updateKey?: string | number;
};

export type TimelineLinearProps = {
  data?: TimelineLinearData;
  config?: TimelineLinearConfig;
  onEvent?: TimelineLinearEventHandler;
};

export type TimelineLinearCardProps = {
  itemData: TimelineLinearItem;
  itemIndex?: number;
  isLast?: boolean;
  config?: TimelineLinearConfig;
  onEvent?: TimelineLinearEventHandler;
};

export const TimelineLinear: ComponentType<TimelineLinearProps>;
export const TimelineLinearSmooth: ComponentType<TimelineLinearProps>;
export const TimelineLinearCard: ComponentType<TimelineLinearCardProps>;

export type TimelineEventRecord = {
  id?: string;
  name?: string;
  label?: string;
  timeStart?: Date | string | number;
  timeEnd?: Date | string | number;
  textSecondary?: string;
  tone?: string;
  color?: string;
};

export type TimelineEventTimeRange = {
  timeStart?: Date | string | number;
  timeEnd?: Date | string | number;
};

export type TimelineEventAggregationLevel = {
  id?: string;
  label?: string;
  unit?: 'minute' | 'hour' | 'day' | 'week' | 'halfMonth' | 'month' | 'year';
  size?: number;
  durationMinMs?: number;
};

export type TimelineEventData = {
  eventById?: Record<string, TimelineEventRecord>;
  eventIdList?: string[];
  eventIdSelected?: string;
  timeRange?: TimelineEventTimeRange;
};

export type TimelineEventConfig = {
  height?: number;
  topChannel?: number;
  laneCountEvent?: number;
  heightBar?: number;
  heightBarAggregate?: number;
  gapBar?: number;
  gapChannelLabel?: number;
  widthLabelMax?: number;
  gapLabel?: number;
  heightLabelLane?: number;
  isLabelChannelHeightLimited?: boolean;
  heightLabelChannelMax?: number;
  labelVariant?: 'detailEdge' | 'compactDot' | 'compactTime';
  isLocked?: boolean;
  isCurrentTimeVisible?: boolean;
  isTimeTextVisible?: boolean;
  locale?: string;
  timeMin?: Date | string | number;
  timeMax?: Date | string | number;
  zoomMinMs?: number;
  zoomMaxMs?: number;
  isAggregationEnabled?: boolean;
  aggregation?: {
    countMin?: number;
    offsetMinute?: number;
    levelList?: TimelineEventAggregationLevel[];
  };
};

export type TimelineEventProps = {
  data?: TimelineEventData;
  config?: TimelineEventConfig;
  onEvent?: (eventType: string, eventData: Record<string, unknown>) => unknown;
};

export const TimelineEvent: ComponentType<TimelineEventProps>;
export const MdxRenderer: ComponentType<any>;

export const DemoPanel: ComponentType<any>;
export const Example: ComponentType<any>;
export const Explanation: ComponentType<any>;
export const KeyChip: ComponentType<any>;
export const Controls: ComponentType<any>;
export const ControlGroup: ComponentType<any>;
export const ControlItem: ComponentType<any>;
export const CompDemoArea: ComponentType<any>;
export const MessageAndOutputs: ComponentType<any>;
export const ExampleGroup: ComponentType<any>;
export const ExampleSwitcher: ComponentType<any>;
export const ExampleSwitchButtons: ComponentType<any>;
export const ExampleJumpLink: ComponentType<any>;
export const ExampleStackVertical: ComponentType<any>;
export function createStoreExampleGroup(options?: { groupId?: string; exampleActiveId?: string }): any;
export function createStoreDemoPanel(): any;

export function parsePathToSegments(...args: any[]): any;
export function navigateToPath(...args: any[]): any;
export function segmentsToPath(...args: any[]): any;
export function convertPathToMongoDotNotation(...args: any[]): any;
export function navigateToParentArray(...args: any[]): any;
export function isPathToArrayItem(...args: any[]): any;
export function extractDocId(...args: any[]): any;

export type Ms48IdParseOptions = {
  form?: 'base36' | 'base36-low' | 'base36-high' | 'decimal';
  timezoneHourOffset?: number;
};

export type Ms48IdBuildOptions = {
  timeMs?: number;
  offset?: number;
};

export type Ms48IdParts = {
  idBigInt: bigint;
  decimalText: string;
  base36Text: string;
  base36LowText: string;
  base36HighText: string;
  timeMs: number;
  offset: number;
  timestampText: string;
};

export type Ms48EncodingCandidate = {
  encoding: string;
  idBigInt: bigint;
  timeMs: number | null;
  offset: number | null;
  timestampText: string;
  isReasonable: boolean;
  errorText: string;
};

export type Ms48EncodingDetection = {
  encoding: string;
  candidates: Ms48EncodingCandidate[];
  errorText: string;
};

export function buildMs48IdBigInt(options?: Ms48IdBuildOptions): bigint;
export function createMs48Id(options?: Ms48IdBuildOptions): string;
export function createMs48IdBigInt(options?: Ms48IdBuildOptions): bigint;
export function createMs48IdDecimal(options?: Ms48IdBuildOptions): string;
export function convertMs48Id(id: string | number | bigint, options?: Ms48IdParseOptions): {
  decimalText: string;
  base36Text: string;
  base36LowText: string;
  base36HighText: string;
};
export function detectMs48StringEncoding(idText: string, options?: Ms48IdParseOptions): Ms48EncodingDetection;
export function extractOffset(idBigInt: bigint): number;
export function extractTimestampMs(idBigInt: bigint): number;
export function formatIdInfo(idText: string, options?: Ms48IdParseOptions): any;
export function formatTimestamp10Ms(timeMs: number, timezoneHourOffset?: number): string;
export function formatTimezoneHourOffset(timezoneHourOffset?: number): string;
export function genIdStr(offset?: number): string;
export function generateSequentialId(): string;
export function getIdInt(unixStampMs?: number, offset?: number): bigint;
export function getRandomIdInt(): bigint;
export function getUnixStampMs(): number;
export function id09azToInt(idText: string): bigint;
export function idIntTo09az(idBigInt: bigint): string;
export function parseMs48Id(id: string | number | bigint, options?: Ms48IdParseOptions): Ms48IdParts;
export function parseMs48IdBigInt(id: string | number | bigint, options?: Ms48IdParseOptions): bigint;

export type { TypeConversionBehavior, ConversionMenuRequest } from './layout/json/JsonContext';
export type { DatabaseSetupProps, TableConfig } from './database/DatabaseSetup';
export type { TableManageProps } from './database/TableManage';
export type FolderColumnDef = {
  data: unknown;
  align?: string;
};
export type FolderColSizeDef = {
  width?: number;
  minWidth?: number;
  resizable?: boolean;
};
export type FolderMessageState = {
  status?: 'idle' | 'loading' | 'success' | 'error';
  messageText?: string;
} | null;
export type FolderViewData = {
  columns?: Record<string, FolderColumnDef>;
  colsOrder?: string[];
  rows?: Array<{ id: string; data?: Record<string, unknown>; rowClassName?: string }>;
  rowIdsSelected?: string[];
  viewCurrent?: 'list' | 'icon';
  contextMenuItems?: unknown[];
  statusBar?: {
    itemCount?: number;
    messageState?: FolderMessageState;
  };
  getRowData?: (rowId: string, colId: string) => unknown;
  getRowIconData?: (rowId: string) => { label?: string; kind?: string };
};
export type FolderViewConfig = {
  compId?: string;
  isLocked?: boolean;
  isListOnly?: boolean;
  isStatusBarVisible?: boolean;
  isStatusItemCountVisible?: boolean;
  isColReorderAllowed?: boolean;
  isRowReorderAllowed?: boolean;
  isLastColFilled?: boolean;
  selectionMode?: 'single' | 'multiple' | 'none';
  colSizeById?: Record<string, FolderColSizeDef>;
  colWidthById?: Record<string, number>;
  bodyHeight?: number;
  viewDefault?: 'list' | 'icon';
  colResizeDragMode?: 'preview' | 'immediate';
  colResizeWidthMode?: 'natural' | 'local';
  colResizeTolerance?: number;
  headerPageUtils?: Record<string, unknown>;
  compHeaderByColId?: (colId: string) => ComponentType<any> | undefined;
  compBodyByColId?: (colId: string, rowId?: string) => ComponentType<any> | undefined;
  isRowDataObservable?: boolean;
  isContextMenuBuiltInDisabled?: boolean;
};
export type FolderViewProps = {
  data?: FolderViewData;
  config?: FolderViewConfig;
  onEvent?: (eventType: string, eventData: Record<string, unknown>) => Promise<{ code: number; message?: string }> | { code: number; message?: string };
};
export type FolderHeaderData = {
  columns: Record<string, FolderColumnDef>;
  colsOrder: string[];
  colWidthById?: Record<string, number>;
};
export type FolderHeaderConfig = {
  colSizeById?: Record<string, FolderColSizeDef>;
  isLocked?: boolean;
  isColReorderAllowed?: boolean;
  isLastColFilled?: boolean;
  colResizeDragMode?: 'preview' | 'immediate';
  colResizeWidthMode?: 'natural' | 'local';
  colResizeTolerance?: number;
  compByColId?: (colId: string) => ComponentType<any> | undefined;
  headerPageUtils?: Record<string, unknown>;
};
export type FolderHeaderProps = {
  data?: FolderHeaderData;
  config?: FolderHeaderConfig;
  onEvent?: FolderViewProps['onEvent'];
};
export type CellDropdownData = {
  value?: unknown;
  options?: Array<{ value: unknown; label?: string }>;
  isEditable?: boolean;
  isBusy?: boolean;
};
export type CellDropdownConfig = {
  isEditable?: boolean;
  isBusy?: boolean;
};
export type CellDropdownProps = {
  data?: CellDropdownData;
  config?: CellDropdownConfig;
  onEvent?: FolderViewProps['onEvent'];
  rowId?: string;
  colId?: string;
};
export type SideListItemData = {
  key?: string;
  id?: string;
  label?: ReactNode;
  name?: string;
  description?: string;
  parentKey?: string | null;
  parentId?: string | null;
  [key: string]: unknown;
};
export type ItemListProps = {
  data?: {
    items?: SideListItemData[];
    selectedItemKey?: string;
    searchText?: string;
  };
  config?: {
    titleText?: string;
    searchPlaceholder?: string;
    isSearchEnabled?: boolean;
    isHeaderVisible?: boolean;
  };
  onEvent?: (eventType: string, eventData: Record<string, unknown>) => Promise<unknown> | unknown;
  items?: SideListItemData[];
  selectedItemKey?: string;
  onItemSelect?: (itemData: SideListItemData, itemKey: string) => Promise<void> | void;
  titleText?: string;
  headerExtraContent?: unknown;
  searchPlaceholder?: string;
  isSearchEnabled?: boolean;
  isHeaderVisible?: boolean;
  getItemKey?: (itemData: SideListItemData) => string;
  getItemLabel?: (itemData: SideListItemData) => string;
  getItemDescription?: (itemData: SideListItemData) => string;
  className?: string;
};
export type ItemTreeProps = {
  data?: {
    items?: SideListItemData[];
    selectedItemKey?: string;
  };
  config?: {
    titleText?: string;
    headerExtraContent?: unknown;
    searchPlaceholder?: string;
    isSearchEnabled?: boolean;
    isHeaderVisible?: boolean;
    getItemKey?: (itemData: SideListItemData) => string;
    getItemLabel?: (itemData: SideListItemData) => string;
    getItemDescription?: (itemData: SideListItemData) => string;
    className?: string;
    indentPx?: number;
    isItemDragEnabled?: boolean;
    getIsItemDraggable?: (itemData: SideListItemData, treeItemData: TreeViewItemData) => boolean;
    getItemDropStatus?: (context: {
      itemKey: string;
      itemData?: SideListItemData | null;
      treeItemData?: TreeViewItemData | null;
      targetItemKey: string;
      targetItemData?: SideListItemData | null;
      targetTreeItemData?: TreeViewItemData | null;
      drop: TreeViewDropInfo;
    }) => boolean | { isDropAllowed?: boolean };
  };
  onEvent?: (eventType: string, eventData: Record<string, unknown>) => Promise<unknown> | unknown;
};
export type EndpointCardActionItem = {
  id: string;
  labelText?: string;
  isVisible?: boolean;
  isDisabled?: boolean;
  isDanger?: boolean;
};
export type EndpointCardData = {
  id?: string;
  titleText?: string;
  descriptionText?: string;
  keyValues?: Array<{ key: string; value: string }>;
  statusTagText?: string;
  statusMessage?: {
    status?: 'idle' | 'loading' | 'success' | 'error';
    messageText: string;
  } | null;
  errorMessage?: string;
};
export type EndpointCardConfig = {
  isSelected?: boolean;
  isLocked?: boolean;
  isUnavailable?: boolean;
  isSelectable?: boolean;
  isCardDisabled?: boolean;
  actionItems?: EndpointCardActionItem[];
  keyColWidth?: string;
  statusTagClassName?: string;
  showStatusDot?: boolean;
  selectedDetailText?: string;
};
export type EndpointCardProps = {
  data?: EndpointCardData;
  config?: EndpointCardConfig;
  onEvent?: (eventType: string, eventData: Record<string, unknown>) => Promise<unknown> | unknown;
};
export const EndpointCard: ComponentType<EndpointCardProps>;
export const FolderHeader: ComponentType<FolderHeaderProps>;
export const FolderView: ComponentType<FolderViewProps>;
export type MetadataKeyValuesData = {
  titleText?: string;
  // column captions shown as a header row above the table
  headerKeyText?: string;
  headerValueText?: string;
  rows?: Array<{ id: string; key: string; value: string }>;
  selectedRowId?: string | null;
  messageState?: {
    status?: 'idle' | 'loading' | 'success' | 'error';
    messageText?: string;
  } | null;
};
export type MetadataKeyValuesConfig = {
  isLocked?: boolean;
  isEditable?: boolean;
  isTitleVisible?: boolean;
  isMessageVisible?: boolean;
  // hide the Up/Down buttons when the caller keeps rows in a derived order
  isMoveVisible?: boolean;
  labelTextByButtonId?: Partial<Record<
    'addAtEnd' | 'addAbove' | 'addBelow' | 'moveUp' | 'moveDown' | 'delete',
    string
  >>;
  keyColWidth?: string;
  requestTimeoutMs?: number;
};
export type MetadataKeyValuesProps = {
  data?: MetadataKeyValuesData;
  config?: MetadataKeyValuesConfig;
  onEvent?: (eventType: string, eventData: Record<string, unknown>) => Promise<unknown> | unknown;
  // extra controls rendered after the built-in buttons, on the same row
  compActionsAfter?: ReactNode;
};

export type ButtonWithDropDownItem = {
  id: string;
  label?: string;
  isDisabled?: boolean;
  children?: ButtonWithDropDownItem[];
  [key: string]: unknown;
};

export type ButtonWithDropDownProps = {
  data?: {
    label?: ReactNode;
    items?: ButtonWithDropDownItem[];
    emptyText?: string;
  };
  config?: {
    isDisabled?: boolean;
    className?: string;
    buttonClassName?: string;
    menuClassName?: string;
    itemClassName?: string;
    disabledItemClassName?: string;
    minWidth?: number;
    menuAlign?: 'left' | 'right';
    isClickPropagationStopped?: boolean;
    isTriggerCloseDisabled?: boolean;
    isTriggerDoubleClickEnabled?: boolean;
    isBackdropCloseDisabled?: boolean;
    isViewportYClamped?: boolean;
    isOpen?: boolean;
    title?: string;
  };
  onEvent?: (eventType: string, eventData: any) => void;
};
export const MetadataKeyValues: ComponentType<MetadataKeyValuesProps>;

export type MenuItemData = {
  id: string;
  label?: ReactNode;
  isDisabled?: boolean;
  data?: unknown;
  children?: MenuItemData[];
  comp?: ComponentType<any>;
  compProps?: Record<string, unknown>;
  isContainer?: boolean;
  preferredWidth?: number;
  preferredHeight?: number;
  [key: string]: unknown;
};

export type MenuPos = {
  x: number;
  y: number;
};

/** Something opened at a point (a menu, a popup) following what lies under it while what holds it scrolls (component/menu/point-follow.js). */
export declare function scrollParentGet(element: Element | null): HTMLElement | null;
export declare function pointAnchorGet(point: { x: number; y: number } | null, option?: { anchorElement?: Element | null; isSkipped?: (element: Element) => boolean }): MenuAnchor | null;
export declare function pointAnchorIsVisible(anchor: MenuAnchor | null): boolean;
export declare function usePointFollow<T extends { x: number; y: number } | null>(point: T, option?: { anchorElement?: Element | null; isSkipped?: (element: Element) => boolean; onLeave?: () => void }): T;

export type MenuAnchor = {
  getRect?: () => DOMRect | {
    left: number;
    top: number;
    width?: number;
    height?: number;
    right?: number;
    bottom?: number;
  } | null;
  getTargetEl?: () => Element | null;
  getVisibilityRoot?: () => Element | null;
  offsetX?: number;
  offsetY?: number;
};

export type MenuCompData = {
  items?: MenuItemData[];
  emptyText?: string;
};

export type MenuCompConfig = {
  isOpen?: boolean;
  posOpen?: MenuPos;
  anchor?: MenuAnchor;
  itemHoverId?: string | null;
  submenuPosOpen?: MenuPos | null;
  minWidth?: number;
  className?: string;
  itemClassName?: string;
  disabledItemClassName?: string;
  isClickPropagationStopped?: boolean;
  isViewportYClamped?: boolean;
  isBackdropScrollPassThrough?: boolean;
  // where the menu is mounted (the body when absent): the element shown in the top layer of the
  // browser the menu was opened from, so that it stands over it
  container?: Element | null;
};

export type MenuCompProps = {
  data?: MenuCompData;
  config?: MenuCompConfig;
  onEvent?: (eventType: string, eventData: any) => void | Promise<{ code: number; message?: string }>;
};

export type MenuDropDownProps = {
  data?: MenuCompData;
  config?: Omit<MenuCompConfig, 'isOpen' | 'anchor' | 'isBackdropScrollPassThrough'>;
  onEvent?: MenuCompProps['onEvent'];
};

export type MenuItem = MenuItemData;
export type MenuItemSingle = MenuItemData;
export type MenuItemSubmenu = MenuItemData & { children: MenuItemData[] };
export type MenuCompItem = MenuItemData;
export type MenuCompItemSingle = MenuItemData;
export type MenuCompItemSubmenu = MenuItemData & { children: MenuItemData[] };
export type MenuContextProps = MenuCompProps;
export type MenuDataItem = MenuItemData;
export type MenuPosition = MenuPos;
