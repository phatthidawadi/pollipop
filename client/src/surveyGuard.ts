export interface TakeSurveyGuardInput {
  status?: string;
  mode?: string;
  answered?: boolean;
  responseId?: string | null;
  closesAt?: string | null;
  isExpired?: boolean;
}

export interface TakeSurveyLockState {
  locked: boolean;
  reason: 'ALREADY_SUBMITTED' | 'CLOSED' | 'EXPIRED' | null;
  title: string | null;
  description: string | null;
  responseId: string | null;
}

export function getTakeSurveyLockState(survey: TakeSurveyGuardInput | null | undefined): TakeSurveyLockState {
  if (!survey) {
    return { locked: false, reason: null, title: null, description: null, responseId: null };
  }

  if (survey.answered) {
    return {
      locked: true,
      reason: 'ALREADY_SUBMITTED',
      title: 'คุณได้ส่งคำตอบสำหรับแบบสอบถามนี้ไปแล้ว',
      description:
        survey.mode === 'ANONYMOUS'
          ? 'แบบสอบถามนี้เป็นแบบไม่ระบุตัวตน ระบบจึงบันทึกสิทธิ์การตอบแล้วและไม่สามารถส่งซ้ำได้'
          : 'คุณสามารถตรวจสอบคำตอบที่ส่งไว้ได้จากปุ่มด้านล่าง หรือกลับไปหน้ารายการแบบสอบถาม',
      responseId: survey.mode === 'IDENTIFIED' && survey.responseId ? survey.responseId : null,
    };
  }

  if (survey.status === 'CLOSED') {
    return {
      locked: true,
      reason: 'CLOSED',
      title: 'แบบสอบถามนี้ปิดรับคำตอบแล้ว',
      description: 'เจ้าของแบบสอบถามได้ปิดรับคำตอบแล้ว จึงไม่สามารถส่งคำตอบเพิ่มเติมได้',
      responseId: null,
    };
  }

  const parsedClosesAt = survey.closesAt ? Date.parse(survey.closesAt) : Number.NaN;
  const expired =
    survey.isExpired === true || (!Number.isNaN(parsedClosesAt) && Date.now() >= parsedClosesAt);

  if (expired) {
    return {
      locked: true,
      reason: 'EXPIRED',
      title: 'แบบสอบถามนี้หมดเวลารับคำตอบแล้ว',
      description: 'แบบสอบถามนี้เลยกำหนดเวลาปิดรับคำตอบแล้ว จึงไม่สามารถส่งคำตอบเพิ่มเติมได้',
      responseId: null,
    };
  }

  return { locked: false, reason: null, title: null, description: null, responseId: null };
}

export interface EditSurveyLockState {
  canEdit: boolean;
  lockNotice: string | null;
}

export function getEditSurveyLockState(status: string | null | undefined): EditSurveyLockState {
  if (status === 'DRAFT') {
    return { canEdit: true, lockNotice: null };
  }
  return {
    canEdit: false,
    lockNotice: `Only draft surveys can be edited. (แบบสอบถามสถานะ ${status || 'UNKNOWN'} ไม่สามารถแก้ไขได้)`,
  };
}
