import { makeAutoObservable } from 'mobx';

// Ui state of the LaneLabel demo: whether the labels follow the scroll, and
// which way their text is written.
class StoreLaneLabelExample {
  isFollowEnabled = true;

  isTextVertical = true;

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true });
  }

  handleEvent(eventType, eventData = {}) {
    if (eventType === 'followEnabledSet') {
      this.isFollowEnabled = eventData.isEnabled === true;
      return { code: 0 };
    }
    if (eventType === 'textVerticalSet') {
      this.isTextVertical = eventData.isVertical === true;
      return { code: 0 };
    }
    return { code: -1, message: `unknown event: ${eventType}` };
  }
}

export function createStoreLaneLabelExample() {
  return new StoreLaneLabelExample();
}
