package com.matbkhdeja.app.data.model;

public final class FaqItem {

    public final String questionAr;
    public final String answerAr;
    public final String questionEn;
    public final String answerEn;

    public FaqItem(String questionAr, String answerAr, String questionEn, String answerEn) {
        this.questionAr = questionAr;
        this.answerAr = answerAr;
        this.questionEn = questionEn;
        this.answerEn = answerEn;
    }
}
