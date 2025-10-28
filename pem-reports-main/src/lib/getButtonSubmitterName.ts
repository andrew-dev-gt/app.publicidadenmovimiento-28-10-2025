export const getButtonSubmitterName = (e: React.BaseSyntheticEvent) => {
  // get the name of the submit button
  let buttonName = "save"; // Valor por defecto

  if (e) {
    // Obtener el submitter del evento nativo
    const nativeEvent = e.nativeEvent as SubmitEvent;
    const submitter = nativeEvent.submitter as HTMLButtonElement | null;

    if (submitter && submitter.name) {
      buttonName = submitter.name;
    }
  }

  return buttonName;
};
