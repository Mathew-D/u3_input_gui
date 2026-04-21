/*
By: <Your Name Here>
Date: 2026-03-02
Program Details: <Program Description Here>
*/

mod modules;
use crate::modules::label::Label;
use crate::modules::text_button::TextButton;
use crate::modules::text_input::TextInput;
use macroquad::prelude::*;

/// Set up window settings before the app runs
fn window_conf() -> Conf {
    Conf {
        window_title: "u3_input_gui".to_string(),
        window_width: 1024,
        window_height: 768,
        fullscreen: false,
        high_dpi: true,
        window_resizable: true,
        sample_count: 4, // MSAA: makes shapes look smoother
        ..Default::default()
    }
}

#[macroquad::main(window_conf)]
async fn main() {
    let mut lbl_out = Label::new("", 50.0, 100.0, 30);

    let btn_text = TextButton::new(100.0, 200.0, 200.0, 60.0, "Click Me", BLUE, GREEN, 30);

    let mut txt_input = TextInput::new(100.0, 300.0, 300.0, 140.0, 25.0);
    txt_input.set_multiline(true);

 //   txt_input.set_max_chars(3);
    loop {
        clear_background(RED);

        draw_line(40.0, 40.0, 100.0, 200.0, 15.0, BLUE);
        draw_rectangle(screen_width() / 2.0 - 60.0, 100.0, 120.0, 60.0, GREEN);
        if btn_text.click() {
            let num = txt_input.get_text().parse::<i32>();

            if let Ok(n) = num {
                lbl_out.set_text(&format!("You entered: {}", n));
            } else {
                lbl_out.set_text("Please enter a valid number.");
            }
        }
        txt_input.draw();
        lbl_out.draw();
        next_frame().await;
    }
}
